/**
 * Downscales oversized camera/DSLR images cleanly to poster-ready dimensions (max 1400px)
 * so uploads complete in milliseconds, exports stay sharp, and browser memory stays low.
 * Preserves alpha transparency for PNG/WebP/SVG images.
 */
export async function optimizeImageForPoster(
  file: File,
  maxDimension = 1400
): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml' || file.type === 'image/gif') {
    return file;
  }
  // Small files (< 350 KB) already decode and upload near-instantly
  if (file.size <= 350 * 1024) {
    return file;
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image decode failed'));
      el.src = objectUrl;
    });

    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;
    if (!natW || !natH) return file;

    const scale = Math.min(1, maxDimension / Math.max(natW, natH));
    // If already within dimension cap and modest file size, keep original bytes
    if (scale === 1 && file.size <= 750 * 1024) {
      return file;
    }

    const targetW = Math.max(1, Math.round(natW * scale));
    const targetH = Math.max(1, Math.round(natH * scale));
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const keepPng = file.type === 'image/png' || file.type === 'image/webp';
    const outMime = keepPng ? 'image/webp' : 'image/jpeg';
    const quality = keepPng ? 0.92 : 0.88;

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), outMime, quality)
    );
    if (!blob || blob.size >= file.size) {
      return file;
    }

    const ext = outMime === 'image/webp' ? 'webp' : 'jpg';
    const baseName = file.name.replace(/\.[^/.]+$/, '') || 'poster-image';
    return new File([blob], `${baseName}.${ext}`, {
      type: outMime,
      lastModified: Date.now(),
    });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Preloads a remote image URL into the browser cache so swapping from an instant
 * local blob preview to a persisted cloud URL happens without visual flicker.
 */
export async function preloadImageUrl(url: string): Promise<void> {
  if (!url || url.startsWith('data:') || url.startsWith('blob:')) return;
  await new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = url;
  });
}
