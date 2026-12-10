/**
 * Downscales oversized camera/DSLR images to poster-ready dimensions (max 2560px)
 * before rendering or persisting them, keeping peak browser memory lower.
 * Preserves alpha transparency for PNG/WebP/SVG images.
 */
export async function optimizeImageForPoster(
  file: File,
  maxDimension = 2560
): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml' || file.type === 'image/gif') {
    return file;
  }

  let bitmap: ImageBitmap | null = null;
  let objectUrl: string | null = null;
  try {
    if (typeof createImageBitmap === 'function') {
      try {
        bitmap = await createImageBitmap(file);
      } catch {
        bitmap = null;
      }
    }

    let img: HTMLImageElement | null = null;
    if (!bitmap) {
      const imageUrl = URL.createObjectURL(file);
      objectUrl = imageUrl;
      img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const element = new Image();
        element.onload = () => resolve(element);
        element.onerror = () => reject(new Error('Image decode failed'));
        element.src = imageUrl;
      });
    }

    const natW = bitmap?.width || img?.naturalWidth || img?.width || 0;
    const natH = bitmap?.height || img?.naturalHeight || img?.height || 0;
    if (!natW || !natH) throw new Error('Image dimensions could not be read');

    const scale = Math.min(1, maxDimension / Math.max(natW, natH));
    if (scale === 1 && file.size <= 750 * 1024) {
      return file;
    }

    const targetW = Math.max(1, Math.round(natW * scale));
    const targetH = Math.max(1, Math.round(natH * scale));
    if (bitmap && scale < 1) {
      try {
        const resizedBitmap = await createImageBitmap(bitmap, {
          resizeWidth: targetW,
          resizeHeight: targetH,
          resizeQuality: 'high',
        });
        bitmap.close();
        bitmap = resizedBitmap;
      } catch {
        // Draw the decoded bitmap directly if resize options are unsupported.
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    const imageSource = bitmap ?? img;
    if (!imageSource) throw new Error('Image decode failed');

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(imageSource, 0, 0, targetW, targetH);

    const keepPng = file.type === 'image/png' || file.type === 'image/webp';
    const outMime = keepPng ? 'image/webp' : 'image/jpeg';
    const quality = keepPng ? 0.92 : 0.88;

    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (result) => (result ? resolve(result) : reject(new Error('Image compression failed'))),
        outMime,
        quality
      )
    );
    if (scale === 1 && blob.size >= file.size) {
      return file;
    }

    const ext = outMime === 'image/webp' ? 'webp' : 'jpg';
    const baseName = file.name.replace(/\.[^/.]+$/, '') || 'poster-image';
    return new File([blob], `${baseName}.${ext}`, {
      type: outMime,
      lastModified: Date.now(),
    });
  } catch (error) {
    throw new Error(
      error instanceof Error
        ? `Unable to prepare image for upload: ${error.message}`
        : 'Unable to prepare image for upload.'
    );
  } finally {
    bitmap?.close();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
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
