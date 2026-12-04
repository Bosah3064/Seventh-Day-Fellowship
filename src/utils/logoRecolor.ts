export interface LogoRecolorOptions {
  tintColor?: string;
  accentColor?: string;
  transparentBg?: boolean;
  recolor?: boolean;
}

const RECOLOR_CACHE = new Map<string, string>();

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16) || 7;
    const g = parseInt(clean[1] + clean[1], 16) || 84;
    const b = parseInt(clean[2] + clean[2], 16) || 200;
    return [r, g, b];
  }
  if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16) || 0;
    const g = parseInt(clean.slice(2, 4), 16) || 0;
    const b = parseInt(clean.slice(4, 6), 16) || 0;
    return [r, g, b];
  }
  return [7, 84, 200];
}

async function loadLogoElement(src: string): Promise<HTMLImageElement> {
  const tryLoad = (url: string, cors: boolean) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      if (cors) img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load logo'));
      img.src = url;
    });

  if (src.startsWith('data:') || src.startsWith('blob:') || src.startsWith('/')) {
    return tryLoad(src, false);
  }
  try {
    return await tryLoad(src, true);
  } catch {
    const res = await fetch(src);
    if (!res.ok) throw new Error('Unable to fetch logo image');
    const blob = await res.blob();
    const objUrl = URL.createObjectURL(blob);
    try {
      return await tryLoad(objUrl, false);
    } finally {
      URL.revokeObjectURL(objUrl);
    }
  }
}

/**
 * Dynamically recolors a church/ministry logo to match poster themes or custom
 * swatches, with optional transparent background extraction, returning a PNG data URL.
 */
export async function recolorLogoImage(
  logoSrc: string,
  options: LogoRecolorOptions
): Promise<string> {
  const {
    tintColor = '#0754C8',
    accentColor = '#F4C542',
    transparentBg = false,
    recolor = true,
  } = options;

  if (!recolor && !transparentBg) {
    return logoSrc;
  }

  const cacheKey = `${logoSrc}|${recolor ? tintColor : 'orig'}|${accentColor}|${transparentBg ? 't' : 'w'}`;
  const cached = RECOLOR_CACHE.get(cacheKey);
  if (cached) return cached;

  const img = await loadLogoElement(logoSrc);
  const maxDim = 640;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(1, Math.round((img.naturalWidth || img.width || 400) * scale));
  const h = Math.max(1, Math.round((img.naturalHeight || img.height || 400) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return logoSrc;

  ctx.drawImage(img, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  const [tr, tg, tb] = hexToRgb(tintColor);
  const [ar, ag, ab] = hexToRgb(accentColor);

  // Sample corner pixel to detect paper background color (usually white/off-white)
  const corners = [0, (w - 1) * 4, (h - 1) * w * 4, (h * w - 1) * 4];
  let paperCount = 0;
  let prSum = 0;
  let pgSum = 0;
  let pbSum = 0;
  for (const cp of corners) {
    if (data[cp + 3] > 200) {
      prSum += data[cp];
      pgSum += data[cp + 1];
      pbSum += data[cp + 2];
      paperCount++;
    }
  }
  const bgLum = paperCount > 0 ? (prSum + pgSum + pbSum) / (3 * paperCount) : 255;
  const hasLightPaperBg = bgLum > 215;

  // Flood-fill edge-connected paper pixels when transparentBg is enabled so boxed paper vanishes cleanly
  const isPaperMask = new Uint8Array(w * h);
  if (hasLightPaperBg) {
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;
    const trySeed = (pxIdx: number) => {
      if (isPaperMask[pxIdx]) return;
      const off = pxIdx * 4;
      if (data[off + 3] < 10) return;
      const minC = Math.min(data[off], data[off + 1], data[off + 2]);
      const maxC = Math.max(data[off], data[off + 1], data[off + 2]);
      if (minC > 210 && maxC - minC < 34) {
        isPaperMask[pxIdx] = 1;
        queue[tail++] = pxIdx;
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
    while (head < tail) {
      const cur = queue[head++];
      const cx = cur % w;
      const cy = (cur - cx) / w;
      if (cx > 0) trySeed(cur - 1);
      if (cx + 1 < w) trySeed(cur + 1);
      if (cy > 0) trySeed(cur - w);
      if (cy + 1 < h) trySeed(cur + w);
    }
  }

  for (let p = 0; p < w * h; p++) {
    const i = p * 4;
    const a = data[i + 3];
    if (a < 10) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const chroma = maxC - minC;
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    // White/paper background pixel (edge-connected or bright uniform paper)
    const isLightPaper =
      isPaperMask[p] === 1 || (hasLightPaperBg && minC > 224 && chroma < 26);
    if (isLightPaper) {
      if (transparentBg) {
        data[i + 3] = 0;
      } else {
        data[i] = 255;
        data[i + 1] = 255;
        data[i + 2] = 255;
      }
      continue;
    }

    // Soft feathering along near-white edge pixels when transparentBg is enabled
    if (transparentBg && hasLightPaperBg && minC > 186 && chroma < 34) {
      const edgeKeep = Math.max(0, Math.min(1, (222 - minC) / 36));
      data[i + 3] = Math.round(a * edgeKeep);
    }

    if (recolor) {
      // Detect warm/golden hues in original logo vs primary cool/dark ink
      const isWarmAccent = r > b + 28 && g > b + 15 && lum > 0.35;
      if (isWarmAccent) {
        const shade = Math.min(1.15, 0.78 + lum * 0.38);
        data[i] = Math.min(255, Math.round(ar * shade));
        data[i + 1] = Math.min(255, Math.round(ag * shade));
        data[i + 2] = Math.min(255, Math.round(ab * shade));
      } else {
        const tintLum = (0.299 * tr + 0.587 * tg + 0.114 * tb) / 255;
        if (tintLum > 0.78) {
          // Bright / white tints: preserve crisp luminance relief without darkening into grey
          const brightMix = 0.86 + lum * 0.14;
          data[i] = Math.min(255, Math.round(tr * brightMix));
          data[i + 1] = Math.min(255, Math.round(tg * brightMix));
          data[i + 2] = Math.min(255, Math.round(tb * brightMix));
        } else {
          // Vivid directional shading: darker ink -> deeper tint, silver highlights -> luminous blend
          const depth = 0.72 + Math.min(1, lum * 1.15) * 0.32;
          const highlight = lum > 0.62 ? (lum - 0.62) * 0.55 : 0;
          data[i] = Math.min(255, Math.round(tr * depth + 255 * highlight));
          data[i + 1] = Math.min(255, Math.round(tg * depth + 255 * highlight));
          data[i + 2] = Math.min(255, Math.round(tb * depth + 255 * highlight));
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const outUrl = canvas.toDataURL('image/png');
  if (RECOLOR_CACHE.size > 40) RECOLOR_CACHE.clear();
  RECOLOR_CACHE.set(cacheKey, outUrl);
  return outUrl;
}

export async function downloadLogoPng(
  logoSrc: string,
  options: LogoRecolorOptions,
  fileName = 'seventh-day-fellowship-logo'
): Promise<void> {
  const dataUrl = await recolorLogoImage(logoSrc, options);
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) {
    throw new Error('Unable to generate logo PNG.');
  }
  const binary = atob(dataUrl.slice(commaIdx + 1));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blobUrl = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
  const link = document.createElement('a');
  const safeName =
    fileName
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-|-$/g, '') || 'sdf-logo';
  link.download = `${safeName}.png`;
  link.href = blobUrl;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
}
