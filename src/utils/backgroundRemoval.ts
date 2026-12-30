export type BgRemovalStrength = 'soft' | 'balanced' | 'strong';

export interface BgRemovalProgress {
  stage: 'loading-ai' | 'segmenting' | 'fallback-cleaning';
  progress?: number;
}

const IMGLY_PUBLIC_PATH =
  'https://staticimgly.com/@imgly/background-removal-data/1.7.0/dist/';
const MAX_OUTPUT_DIMENSION = 8192;
const MAX_OUTPUT_PIXELS = 20_000_000;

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
  const minComponentSize = Math.max(8, Math.floor(total * 0.00008));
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
      const y = Math.floor(current / width);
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
      if (value < 18) continue;

      if (value < 190) {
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
              alpha[ny * width + nx] >= 160
            ) {
              supportedBySubject = true;
              break;
            }
          }
        }
        if (!supportedBySubject) continue;
        refined[index] = Math.round(value * 0.92);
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
 * Normalizes any uploaded/remote image to a clean PNG canvas (max 1024px)
 * so AI segmentation runs quickly without OOM or CORS taint.
 */
async function prepareNormalizedPngBlob(
  src: string,
  maxDim = 1024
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
  maskBlob: Blob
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
    const maskPixels = maskCtx.getImageData(0, 0, maskWidth, maskHeight);
    const refinedAlpha = refineBackgroundMaskAlpha(maskPixels.data, maskWidth, maskHeight);
    if (!hasVisibleSubjectAlpha(refinedAlpha)) {
      throw new Error('Background removal would hide the subject. The original photo was left unchanged.');
    }
    for (let i = 0; i < refinedAlpha.length; i++) {
      maskPixels.data[i * 4 + 3] = refinedAlpha[i];
    }
    maskCtx.putImageData(maskPixels, 0, 0);

    const sourceWidth = image.naturalWidth || image.width;
    const sourceHeight = image.naturalHeight || image.height;
    const { width, height } = getBackgroundRemovalOutputSize(sourceWidth, sourceHeight);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    ctx.drawImage(image, 0, 0, width, height);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(maskCanvas, 0, 0, width, height);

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

/**
 * Multi-zone outer border cluster + interior pocket removal fallback
 * when offline or when ONNX weights cannot be downloaded.
 */
export async function removeBackgroundSmartLocal(
  imageSrc: string,
  strength: BgRemovalStrength = 'balanced'
): Promise<string> {
  const { canvas, ctx, image } = await prepareNormalizedPngBlob(imageSrc, 960);
  const w = canvas.width;
  const h = canvas.height;
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const total = w * h;

  // Sample outer 5% border ring across top, left, right, and top corners
  const palette: Array<[number, number, number]> = [];
  const bandX = Math.max(4, Math.floor(w * 0.05));
  const bandY = Math.max(4, Math.floor(h * 0.05));
  const step = Math.max(2, Math.floor(Math.min(w, h) / 48));

  const tryPushColor = (x: number, y: number) => {
    const p = (y * w + x) * 4;
    if (data[p + 3] < 180) return;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    if (!palette.some(([pr, pg, pb]) => perceptualDist(r, g, b, pr, pg, pb) < 16)) {
      if (palette.length < 24) palette.push([r, g, b]);
    }
  };

  for (let x = 0; x < w; x += step) {
    for (let y = 0; y < bandY; y += Math.max(2, Math.floor(bandY / 2))) {
      tryPushColor(x, y);
    }
  }
  for (let y = 0; y < Math.floor(h * 0.9); y += step) {
    tryPushColor(0, y);
    tryPushColor(Math.min(w - 1, bandX), y);
    tryPushColor(w - 1, y);
    tryPushColor(Math.max(0, w - 1 - bandX), y);
  }

  if (palette.length === 0) {
    throw new Error('Could not identify the background. The original image was left unchanged.');
  }

  const nearestPaletteDist = (r: number, g: number, b: number) => {
    let best = 999;
    let bestColor = palette[0];
    for (let i = 0; i < palette.length; i++) {
      const c = palette[i];
      const d = perceptualDist(r, g, b, c[0], c[1], c[2]);
      if (d < best) {
        best = d;
        bestColor = c;
      }
    }
    return { dist: best, color: bestColor };
  };

  const hardTol = strength === 'soft' ? 32 : strength === 'strong' ? 66 : 48;
  const softBand = strength === 'soft' ? 18 : strength === 'strong' ? 28 : 24;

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
    const { dist } = nearestPaletteDist(data[p], data[p + 1], data[p + 2]);
    if (dist <= hardTol) {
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

  while (head < tail) {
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

      const { dist: dPalette } = nearestPaletteDist(data[np], data[np + 1], data[np + 2]);
      const dLocal = perceptualDist(data[np], data[np + 1], data[np + 2], cr, cg, cb);
      if (dPalette <= hardTol || (dPalette <= hardTol + softBand * 0.85 && dLocal <= 18)) {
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

  // Also clear isolated background pockets matching top-border clusters outside center face core
  const topCluster = palette[0];
  const cxCenter = w * 0.5;
  const cyCenter = h * 0.48;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (isBg[idx]) continue;
      const normDist = Math.hypot((x - cxCenter) / (w * 0.28), (y - cyCenter) / (h * 0.34));
      if (normDist < 0.72) continue; // protect subject center face & clothing
      const p = idx * 4;
      const dTop = perceptualDist(data[p], data[p + 1], data[p + 2], topCluster[0], topCluster[1], topCluster[2]);
      if (dTop <= hardTol * 0.72) {
        isBg[idx] = 1;
      }
    }
  }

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
        const { dist: d } = nearestPaletteDist(data[p], data[p + 1], data[p + 2]);
        if (d < hardTol + softBand) {
          const factor = Math.max(
            0.16,
            Math.min(1, (d - hardTol * 0.6) / (softBand + hardTol * 0.4))
          );
          const edgeAtten = Math.max(0.22, 1 - bgNeighbors * 0.08);
          alphaOut[idx] = Math.round(data[p + 3] * factor * edgeAtten);
        } else if (bgNeighbors >= 2) {
          alphaOut[idx] = Math.round(data[p + 3] * (1 - bgNeighbors * 0.06));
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
  return applyMaskToSourceImage(image, maskBlob);
}

let cachedAiDeps: Promise<[
  typeof import('@imgly/background-removal'),
  typeof import('onnxruntime-web')
]> | null = null;

function loadAiDeps() {
  if (!cachedAiDeps) {
    cachedAiDeps = Promise.all([
      import('@imgly/background-removal'),
      import('onnxruntime-web'),
    ]).catch((err) => {
      cachedAiDeps = null;
      throw err;
    });
  }
  return cachedAiDeps;
}

/**
 * Automatic client-side AI background removal (`@imgly/background-removal`).
 * Uses `isnet_fp16` (native 1024px resolution, ~2× smaller/faster than FP32
 * with full cutout accuracy — avoiding aggressive `isnet_quint8` clipping).
 * `strong` uses full FP32 `isnet`.
 */
export async function removeImageBackgroundClean(
  imageSrc: string,
  strength: BgRemovalStrength = 'balanced',
  onProgress?: (p: BgRemovalProgress) => void
): Promise<string> {
  try {
    onProgress?.({ stage: 'loading-ai', progress: 5 });
    const [[{ removeBackground }, { env }], { blob: normalizedBlob, image }] =
      await Promise.all([
        loadAiDeps(),
        prepareNormalizedPngBlob(imageSrc, 1024),
      ]);

    const threads =
      typeof crossOriginIsolated !== 'undefined' && crossOriginIsolated
        ? Math.min(4, Math.max(1, navigator.hardwareConcurrency || 2))
        : 1;
    env.wasm.numThreads = threads;
    onProgress?.({ stage: 'segmenting', progress: 10 });
    const modelChoice = strength === 'strong' ? 'isnet' : 'isnet_fp16';

    const outBlob = await removeBackground(normalizedBlob, {
      publicPath: IMGLY_PUBLIC_PATH,
      device: 'cpu',
      proxyToWorker: false,
      model: modelChoice,
      output: {
        format: 'image/png',
        quality: 0.95,
      },
      progress: (key: string, current: number, total: number) => {
        if (total > 0) {
          const pct = Math.min(99, Math.round((current / total) * 100));
          onProgress?.({
            stage: key.startsWith('fetch:') ? 'loading-ai' : 'segmenting',
            progress: pct,
          });
        }
      },
    });
    return await applyMaskToSourceImage(image, outBlob);
  } catch (err) {
    console.warn('AI background segmentation fallback triggered:', err);
    onProgress?.({ stage: 'fallback-cleaning', progress: 65 });
    throw new Error(
      'AI background model could not finish (check internet or try again). Your original photo was kept unchanged so nothing gets cut off.'
    );
  }
}
