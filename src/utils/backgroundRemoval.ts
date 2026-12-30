export type BgRemovalStrength = 'soft' | 'balanced' | 'strong';
export type BgRemovalMode = 'ai' | 'fast';

export interface BgRemovalProgress {
  stage: 'loading-ai' | 'segmenting' | 'fallback-cleaning' | 'refining';
  progress?: number;
  detail?: string;
}

const IMGLY_PUBLIC_PATH =
  'https://staticimgly.com/@imgly/background-removal-data/1.7.0/dist/';
const MAX_OUTPUT_DIMENSION = 8192;
const MAX_OUTPUT_PIXELS = 20_000_000;
const AI_TIMEOUT_MS = 38_000;

function yieldToBrowser(): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, 0));
}

export function getBackgroundRemovalOutputSize(
  sourceWidth: number,
  sourceHeight: number
): { width: number; height: number } {
  if (
    !Number.isFinite(sourceWidth) ||
    !Number.isFinite(sourceHeight) ||
    sourceWidth <= 0 ||
    sourceHeight <= 0
  ) {
    throw new RangeError('Image dimensions must be positive finite numbers.');
  }

  const scale = Math.min(
    1,
    MAX_OUTPUT_DIMENSION / Math.max(sourceWidth, sourceHeight),
    Math.sqrt(MAX_OUTPUT_PIXELS / (sourceWidth * sourceHeight))
  );
  return {
    width: Math.max(1, Math.floor(sourceWidth * scale)),
    height: Math.max(1, Math.floor(sourceHeight * scale)),
  };
}

export function refineBackgroundMaskAlpha(
  pixels: Uint8ClampedArray,
  width: number,
  height: number
): Uint8ClampedArray {
  const total = width * height;
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width <= 0 ||
    height <= 0 ||
    pixels.length !== total * 4
  ) {
    throw new RangeError('Mask dimensions do not match its pixel data.');
  }

  const alpha = new Uint8ClampedArray(total);
  for (let i = 0; i < total; i++) {
    alpha[i] = pixels[i * 4 + 3];
  }

  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  const minComponentSize = Math.max(8, Math.floor(total * 0.00012));
  const componentThreshold = 64;

  for (let start = 0; start < total; start++) {
    if (visited[start] || alpha[start] < componentThreshold) continue;

    let head = 0;
    let tail = 0;
    queue[tail++] = start;
    visited[start] = 1;

    while (head < tail) {
      const current = queue[head++];
      const x = current % width;
      const y = (current - x) / width;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
          const next = ny * width + nx;
          if (visited[next] || alpha[next] < componentThreshold) continue;
          visited[next] = 1;
          queue[tail++] = next;
        }
      }
    }

    if (tail < minComponentSize) {
      for (let i = 0; i < tail; i++) {
        alpha[queue[i]] = 0;
      }
    }
  }

  const refined = new Uint8ClampedArray(total);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = y * width + x;
      const value = alpha[index];
      if (value < 28) continue;

      if (value < 205) {
        let supportedBySubject = false;
        for (let dy = -1; dy <= 1 && !supportedBySubject; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = x + dx;
            const ny = y + dy;
            if (
              nx >= 0 &&
              nx < width &&
              ny >= 0 &&
              ny < height &&
              alpha[ny * width + nx] >= 200
            ) {
              supportedBySubject = true;
              break;
            }
          }
        }
        if (!supportedBySubject) continue;
        // Gently tighten translucent fringe so light wall halos vanish cleanly
        refined[index] = Math.round(value * 0.78);
      } else {
        refined[index] = value;
      }
    }
  }

  return refined;
}

export function hasVisibleSubjectAlpha(alpha: Uint8ClampedArray): boolean {
  if (alpha.length === 0) return false;
  const minimumVisiblePixels = Math.max(16, Math.ceil(alpha.length * 0.0005));
  let visiblePixels = 0;
  for (const value of alpha) {
    if (value >= 24 && ++visiblePixels >= minimumVisiblePixels) return true;
  }
  return false;
}

/**
 * Pulls RGB values of semi-transparent edge pixels toward nearby solid subject
 * pixels to eliminate bright white/gray outlines against dark poster backgrounds.
 */
function defringeSubjectEdges(
  data: Uint8ClampedArray,
  width: number,
  height: number
): void {
  const copy = new Uint8ClampedArray(data);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4;
      const a = copy[idx + 3];
      if (a < 18 || a > 228) continue;

      let sr = 0;
      let sg = 0;
      let sb = 0;
      let count = 0;
      for (let dy = -2; dy <= 2; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;
          const np = (ny * width + nx) * 4;
          if (copy[np + 3] >= 235) {
            sr += copy[np];
            sg += copy[np + 1];
            sb += copy[np + 2];
            count++;
          }
        }
      }
      if (count > 0) {
        const blend = Math.max(0.35, Math.min(0.88, (235 - a) / 220));
        data[idx] = Math.round(copy[idx] * (1 - blend) + (sr / count) * blend);
        data[idx + 1] = Math.round(copy[idx + 1] * (1 - blend) + (sg / count) * blend);
        data[idx + 2] = Math.round(copy[idx + 2] * (1 - blend) + (sb / count) * blend);
      }
    }
  }
}

async function loadDrawableImage(src: string): Promise<HTMLImageElement> {
  const tryLoad = (url: string, withCors: boolean) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      if (withCors) img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = url;
    });

  if (src.startsWith('data:') || src.startsWith('blob:') || src.startsWith('/')) {
    return tryLoad(src, false);
  }

  try {
    return await tryLoad(src, true);
  } catch {
    const resp = await fetch(src);
    if (!resp.ok) throw new Error('Unable to fetch image for background removal');
    const blob = await resp.blob();
    const objUrl = URL.createObjectURL(blob);
    try {
      return await tryLoad(objUrl, false);
    } finally {
      URL.revokeObjectURL(objUrl);
    }
  }
}

/**
 * Normalizes any uploaded/remote image to a compact PNG canvas (max 768px for fast AI
 * segmentation without freezing the tab) while retaining the full-res source image.
 */
async function prepareNormalizedPngBlob(
  src: string,
  maxDim = 768
): Promise<{
  blob: Blob;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  image: HTMLImageElement;
}> {
  const img = await loadDrawableImage(src);
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(1, Math.round((img.naturalWidth || img.width || 600) * scale));
  const h = Math.max(1, Math.round((img.naturalHeight || img.height || 600) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.drawImage(img, 0, 0, w, h);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Image blob conversion failed'))),
      'image/png'
    );
  });

  return { blob, canvas, ctx, image: img };
}

async function applyMaskToSourceImage(
  image: HTMLImageElement,
  maskBlob: Blob,
  defringe = true
): Promise<string> {
  const maskUrl = URL.createObjectURL(maskBlob);
  try {
    const mask = await loadDrawableImage(maskUrl);
    const maskWidth = mask.naturalWidth || mask.width;
    const maskHeight = mask.naturalHeight || mask.height;
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = maskWidth;
    maskCanvas.height = maskHeight;
    const maskCtx = maskCanvas.getContext('2d', { willReadFrequently: true });
    if (!maskCtx) throw new Error('Canvas 2D context unavailable');
    maskCtx.drawImage(mask, 0, 0);

    await yieldToBrowser();
    const maskPixels = maskCtx.getImageData(0, 0, maskWidth, maskHeight);
    const refinedAlpha = refineBackgroundMaskAlpha(maskPixels.data, maskWidth, maskHeight);
    if (!hasVisibleSubjectAlpha(refinedAlpha)) {
      throw new Error(
        'Background removal would hide the subject. The original photo was left unchanged.'
      );
    }
    for (let i = 0; i < refinedAlpha.length; i++) {
      maskPixels.data[i * 4 + 3] = refinedAlpha[i];
    }
    maskCtx.putImageData(maskPixels, 0, 0);

    await yieldToBrowser();
    const sourceWidth = image.naturalWidth || image.width;
    const sourceHeight = image.naturalHeight || image.height;
    const { width, height } = getBackgroundRemovalOutputSize(sourceWidth, sourceHeight);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: defringe });
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    ctx.drawImage(image, 0, 0, width, height);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(maskCanvas, 0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over';

    // Run halo color decontamination on a manageable canvas so huge 4K photos don't freeze
    if (defringe && width * height <= 2_400_000) {
      const outPixels = ctx.getImageData(0, 0, width, height);
      defringeSubjectEdges(outPixels.data, width, height);
      ctx.putImageData(outPixels, 0, 0);
    }

    const output = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Image blob conversion failed'))),
        'image/png'
      );
    });
    return await blobToDataUrl(output);
  } finally {
    URL.revokeObjectURL(maskUrl);
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Unable to read PNG output'));
    reader.readAsDataURL(blob);
  });
}

function perceptualDist(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  const rMean = (r1 + r2) * 0.5;
  const wr = 2 + rMean / 256;
  const wg = 4;
  const wb = 2 + (255 - rMean) / 256;
  return Math.sqrt(wr * dr * dr + wg * dg * dg + wb * db * db) / 3;
}

function getSaturation(r: number, g: number, b: number): number {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max === 0 ? 0 : (max - min) / max;
}

/**
 * Fast non-blocking local flood-fill + shaded-wall cleanup fallback.
 * Optimized at 640px with event-loop yields so the browser never hangs.
 */
async function removeBackgroundSmartLocal(
  imageSrc: string,
  strength: BgRemovalStrength = 'balanced'
): Promise<string> {
  const { canvas, ctx, image } = await prepareNormalizedPngBlob(imageSrc, 640);
  const w = canvas.width;
  const h = canvas.height;
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const total = w * h;

  await yieldToBrowser();

  // Sample outer border ring (top, left, right, upper-sides)
  const palette: Array<[number, number, number]> = [];
  const bandX = Math.max(4, Math.floor(w * 0.06));
  const bandY = Math.max(4, Math.floor(h * 0.06));
  const step = Math.max(2, Math.floor(Math.min(w, h) / 40));

  const tryPushColor = (x: number, y: number) => {
    const p = (y * w + x) * 4;
    if (data[p + 3] < 180) return;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    if (!palette.some(([pr, pg, pb]) => perceptualDist(r, g, b, pr, pg, pb) < 14)) {
      if (palette.length < 28) palette.push([r, g, b]);
    }
  };

  for (let x = 0; x < w; x += step) {
    for (let y = 0; y < bandY; y += Math.max(2, Math.floor(bandY / 2))) {
      tryPushColor(x, y);
    }
  }
  for (let y = 0; y < Math.floor(h * 0.92); y += step) {
    tryPushColor(0, y);
    tryPushColor(Math.min(w - 1, bandX), y);
    tryPushColor(w - 1, y);
    tryPushColor(Math.max(0, w - 1 - bandX), y);
  }

  if (palette.length === 0) {
    throw new Error('Could not identify the background. The original image was left unchanged.');
  }

  // Detect whether the border is mostly bright/neutral (e.g., white/light-gray wall or door)
  let brightNeutralBorderCount = 0;
  for (const [pr, pg, pb] of palette) {
    const luma = 0.299 * pr + 0.587 * pg + 0.114 * pb;
    if (luma >= 185 && getSaturation(pr, pg, pb) <= 0.22) {
      brightNeutralBorderCount++;
    }
  }
  const hasLightNeutralBg = brightNeutralBorderCount >= Math.max(1, Math.floor(palette.length * 0.35));

  const nearestPaletteDist = (r: number, g: number, b: number) => {
    let best = 999;
    for (let i = 0; i < palette.length; i++) {
      const c = palette[i];
      const d = perceptualDist(r, g, b, c[0], c[1], c[2]);
      if (d < best) best = d;
    }
    return best;
  };

  const hardTol = strength === 'soft' ? 30 : strength === 'strong' ? 62 : 46;
  const softBand = strength === 'soft' ? 16 : strength === 'strong' ? 28 : 22;

  const visited = new Uint8Array(total);
  const isBg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const trySeed = (idx: number) => {
    if (visited[idx]) return;
    const p = idx * 4;
    if (data[p + 3] < 40) {
      visited[idx] = 1;
      isBg[idx] = 1;
      queue[tail++] = idx;
      return;
    }
    const d = nearestPaletteDist(data[p], data[p + 1], data[p + 2]);
    if (d <= hardTol) {
      visited[idx] = 1;
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    trySeed(x);
    trySeed((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    trySeed(y * w);
    trySeed(y * w + (w - 1));
  }

  const dx = [-1, 1, 0, 0, -1, 1, -1, 1];
  const dy = [0, 0, -1, 1, -1, -1, 1, 1];

  let iter = 0;
  while (head < tail) {
    if ((++iter & 65535) === 0) await yieldToBrowser();
    const cur = queue[head++];
    const cx = cur % w;
    const cy = (cur - cx) / w;
    const cp = cur * 4;
    const cr = data[cp];
    const cg = data[cp + 1];
    const cb = data[cp + 2];

    for (let k = 0; k < 8; k++) {
      const nx = cx + dx[k];
      const ny = cy + dy[k];
      if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
      const nIdx = ny * w + nx;
      if (visited[nIdx]) continue;
      visited[nIdx] = 1;

      const np = nIdx * 4;
      if (data[np + 3] < 35) {
        isBg[nIdx] = 1;
        queue[tail++] = nIdx;
        continue;
      }

      const nr = data[np];
      const ng = data[np + 1];
      const nb = data[np + 2];
      const dPalette = nearestPaletteDist(nr, ng, nb);
      const dLocal = perceptualDist(nr, ng, nb, cr, cg, cb);

      const isSmoothWallStep =
        hasLightNeutralBg &&
        0.299 * nr + 0.587 * ng + 0.114 * nb >= 170 &&
        getSaturation(nr, ng, nb) <= 0.2 &&
        dLocal <= 14 &&
        dPalette <= hardTol + softBand * 1.45;

      if (
        dPalette <= hardTol ||
        (dPalette <= hardTol + softBand && dLocal <= 18) ||
        isSmoothWallStep
      ) {
        isBg[nIdx] = 1;
        queue[tail++] = nIdx;
      }
    }
  }

  let backgroundPixelCount = 0;
  for (let i = 0; i < total; i++) {
    if (isBg[i]) backgroundPixelCount++;
  }
  if (backgroundPixelCount === 0) {
    throw new Error('Could not identify the background. Try an image with clearer contrast.');
  }

  // Clear isolated bright neutral pockets (e.g. door gaps between arms & torso), never eating face/center
  if (hasLightNeutralBg) {
    const cxCenter = w * 0.5;
    const cyCenter = h * 0.44;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        if (isBg[idx]) continue;
        const normDist = Math.hypot((x - cxCenter) / (w * 0.3), (y - cyCenter) / (h * 0.36));
        if (normDist < 0.78) continue;
        const p = idx * 4;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        if (luma >= 210 && getSaturation(r, g, b) <= 0.12 && nearestPaletteDist(r, g, b) <= hardTol * 0.65) {
          isBg[idx] = 1;
        }
      }
    }
  }

  await yieldToBrowser();

  // Compute alpha with gentle anti-aliased edge feathering
  const alphaOut = new Uint8ClampedArray(total);
  for (let i = 0; i < total; i++) {
    alphaOut[i] = isBg[i] ? 0 : data[i * 4 + 3];
  }

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (isBg[idx]) continue;

      let bgNeighbors = 0;
      for (let k = 0; k < 8; k++) {
        if (isBg[(y + dy[k]) * w + (x + dx[k])]) bgNeighbors++;
      }

      if (bgNeighbors > 0) {
        const p = idx * 4;
        const d = nearestPaletteDist(data[p], data[p + 1], data[p + 2]);
        if (d < hardTol + softBand) {
          const factor = Math.max(
            0.1,
            Math.min(1, (d - hardTol * 0.55) / (softBand + hardTol * 0.45))
          );
          const edgeAtten = Math.max(0.18, 1 - bgNeighbors * 0.1);
          alphaOut[idx] = Math.round(data[p + 3] * factor * edgeAtten);
        } else if (bgNeighbors >= 2) {
          alphaOut[idx] = Math.round(data[p + 3] * (1 - bgNeighbors * 0.08));
        }
      }
    }
  }

  for (let i = 0; i < total; i++) {
    data[i * 4 + 3] = alphaOut[i];
  }

  ctx.putImageData(imgData, 0, 0);
  const maskBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Image mask conversion failed'))),
      'image/png'
    );
  });
  return applyMaskToSourceImage(image, maskBlob, true);
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error(message)), timeoutMs);
    promise.then(
      (val) => {
        window.clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        window.clearTimeout(timer);
        reject(err);
      }
    );
  });
}

/**
 * Automatic client-side AI background removal (`@imgly/background-removal`):
 * - Uses fast quantized `isnet_quint8` by default (~4× smaller/faster than fp32 `isnet`).
 * - Runs off the main UI thread (`proxyToWorker: true`) so the app never freezes.
 * - Includes a safety timeout + edge defringe/decontamination so cutouts stay crisp.
 * - Supports explicit `'fast'` mode for instant offline background removal.
 */
export async function removeImageBackgroundClean(
  imageSrc: string,
  strength: BgRemovalStrength = 'balanced',
  onProgress?: (p: BgRemovalProgress) => void,
  mode: BgRemovalMode = 'ai'
): Promise<string> {
  if (mode === 'fast') {
    onProgress?.({ stage: 'fallback-cleaning', progress: 40, detail: 'Fast cleaning...' });
    await yieldToBrowser();
    return removeBackgroundSmartLocal(imageSrc, strength);
  }

  try {
    onProgress?.({ stage: 'loading-ai', progress: 5, detail: 'Preparing photo...' });
    await yieldToBrowser();

    const [{ removeBackground }, { env }, { blob: normalizedBlob, image }] = await Promise.all([
      import('@imgly/background-removal'),
      import('onnxruntime-web'),
      prepareNormalizedPngBlob(imageSrc, strength === 'strong' ? 896 : 768),
    ]);

    env.wasm.numThreads = 1;
    onProgress?.({ stage: 'segmenting', progress: 12, detail: 'Starting AI cutout...' });

    // Use compact fast quantized model by default so download + inference don't hang the browser
    const modelChoice = strength === 'strong' ? 'isnet_fp16' : 'isnet_quint8';

    const outBlob = await withTimeout(
      removeBackground(normalizedBlob, {
        publicPath: IMGLY_PUBLIC_PATH,
        device: 'cpu',
        proxyToWorker: true,
        model: modelChoice,
        output: {
          format: 'image/png',
          quality: 0.95,
        },
        progress: (key: string, current: number, total: number) => {
          if (total > 0) {
            const pct = Math.min(96, Math.max(12, Math.round((current / total) * 100)));
            const isFetch = key.toLowerCase().includes('fetch');
            onProgress?.({
              stage: isFetch ? 'loading-ai' : 'segmenting',
              progress: pct,
              detail: isFetch ? `Loading AI ${pct}%` : `Cutting out ${pct}%`,
            });
          }
        },
      }),
      AI_TIMEOUT_MS,
      'AI background removal took too long; switching to fast cleanup.'
    );

    onProgress?.({ stage: 'refining', progress: 98, detail: 'Cleaning edges...' });
    await yieldToBrowser();
    return await applyMaskToSourceImage(image, outBlob, true);
  } catch (err) {
    console.warn('AI background segmentation fallback triggered:', err);
    onProgress?.({ stage: 'fallback-cleaning', progress: 70, detail: 'Fast local cleanup...' });
    await yieldToBrowser();
    return await removeBackgroundSmartLocal(imageSrc, strength);
  }
}
