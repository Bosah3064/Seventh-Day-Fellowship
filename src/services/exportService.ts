import { toJpeg, toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import type { PosterDimensions } from '../types';

function sanitizeFileName(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'seventh-day-fellowship-poster'
  );
}

function dataUrlToBlob(dataUrl: string): Blob {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) {
    throw new Error('Invalid image export data.');
  }
  const header = dataUrl.slice(0, commaIdx);
  const body = dataUrl.slice(commaIdx + 1);
  const mimeMatch = header.match(/data:([^;]+)/i);
  const mime = mimeMatch ? mimeMatch[1] : 'image/png';
  const isBase64 = /;base64/i.test(header);

  if (isBase64) {
    const binary = atob(body);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  }
  return new Blob([decodeURIComponent(body)], { type: mime });
}

function triggerDataUrlDownload(dataUrl: string, filename: string): void {
  triggerBlobDownload(dataUrlToBlob(dataUrl), filename);
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = filename;
  link.href = objectUrl;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 15000);
}

export interface PosterZipImage {
  filename: string;
  blob: Blob;
}

const CRC32_TABLE = new Uint32Array(256);
for (let i = 0; i < CRC32_TABLE.length; i++) {
  let value = i;
  for (let bit = 0; bit < 8; bit++) {
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  }
  CRC32_TABLE[i] = value >>> 0;
}

function getCrc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc = CRC32_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function copyBytesToArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}

function setDosTimestamp(view: DataView, timeOffset: number, dateOffset: number): void {
  const now = new Date();
  const year = Math.min(2107, Math.max(1980, now.getFullYear()));
  const dosTime =
    (now.getHours() << 11) |
    (now.getMinutes() << 5) |
    Math.floor(now.getSeconds() / 2);
  const dosDate =
    ((year - 1980) << 9) |
    ((now.getMonth() + 1) << 5) |
    now.getDate();
  view.setUint16(timeOffset, dosTime, true);
  view.setUint16(dateOffset, dosDate, true);
}

export async function createPosterPngZipBlob(images: readonly PosterZipImage[]): Promise<Blob> {
  if (images.length === 0) throw new Error('Select at least one poster to download.');
  if (images.length > 0xffff) throw new Error('The selected poster set is too large to package.');

  const encoder = new TextEncoder();
  const localParts: ArrayBuffer[] = [];
  const centralParts: ArrayBuffer[] = [];
  let localOffset = 0;

  for (const image of images) {
    const name = image.filename.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-');
    const nameBytes = encoder.encode(name);
    if (nameBytes.length > 0xffff) throw new Error('A poster filename is too long to package.');

    const fileBuffer = await image.blob.arrayBuffer();
    const bytes = new Uint8Array(fileBuffer);
    if (
      bytes.length > 0xffffffff ||
      localOffset + 30 + nameBytes.length + bytes.length > 0xffffffff
    ) {
      throw new Error('The selected poster set exceeds the supported ZIP size.');
    }

    const checksum = getCrc32(bytes);
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const localView = new DataView(localHeader.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true);
    localView.setUint16(6, 0x0800, true);
    localView.setUint16(8, 0, true);
    setDosTimestamp(localView, 10, 12);
    localView.setUint32(14, checksum, true);
    localView.setUint32(18, bytes.length, true);
    localView.setUint32(22, bytes.length, true);
    localView.setUint16(26, nameBytes.length, true);
    localView.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);
    localParts.push(copyBytesToArrayBuffer(localHeader), fileBuffer);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const centralView = new DataView(centralHeader.buffer);
    centralView.setUint32(0, 0x02014b50, true);
    centralView.setUint16(4, 20, true);
    centralView.setUint16(6, 20, true);
    centralView.setUint16(8, 0x0800, true);
    centralView.setUint16(10, 0, true);
    setDosTimestamp(centralView, 12, 14);
    centralView.setUint32(16, checksum, true);
    centralView.setUint32(20, bytes.length, true);
    centralView.setUint32(24, bytes.length, true);
    centralView.setUint16(28, nameBytes.length, true);
    centralView.setUint16(30, 0, true);
    centralView.setUint16(32, 0, true);
    centralView.setUint16(34, 0, true);
    centralView.setUint16(36, 0, true);
    centralView.setUint32(38, 0, true);
    centralView.setUint32(42, localOffset, true);
    centralHeader.set(nameBytes, 46);
    centralParts.push(copyBytesToArrayBuffer(centralHeader));
    localOffset += localHeader.length + bytes.length;
  }

  const centralSize = centralParts.reduce((total, part) => total + part.byteLength, 0);
  if (centralSize > 0xffffffff || localOffset + centralSize + 22 > 0xffffffff) {
    throw new Error('The selected poster set exceeds the supported ZIP size.');
  }
  const endRecord = new Uint8Array(22);
  const endView = new DataView(endRecord.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(4, 0, true);
  endView.setUint16(6, 0, true);
  endView.setUint16(8, images.length, true);
  endView.setUint16(10, images.length, true);
  endView.setUint32(12, centralSize, true);
  endView.setUint32(16, localOffset, true);
  endView.setUint16(20, 0, true);

  return new Blob(
    [...localParts, ...centralParts, copyBytesToArrayBuffer(endRecord)],
    { type: 'application/zip' }
  );
}

export async function downloadPosterPngZip(
  images: readonly PosterZipImage[],
  title: string
): Promise<void> {
  const blob = await createPosterPngZipBlob(images);
  triggerBlobDownload(blob, `${sanitizeFileName(title)}-poster-options.zip`);
}

export async function renderElementToPngBlob(
  element: HTMLElement,
  dimensions: PosterDimensions
): Promise<Blob> {
  return dataUrlToBlob(await renderElementToPngDataUrl(element, dimensions));
}

async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Unable to read image blob.'));
      }
    };
    reader.onerror = () => reject(new Error('FileReader failed.'));
    reader.readAsDataURL(blob);
  });
}

async function resolveImageAsDataUrl(src: string): Promise<string | null> {
  if (!src) return null;
  if (src.startsWith('data:')) return src;

  try {
    const isBlobOrRelative =
      src.startsWith('blob:') || src.startsWith('/') || src.startsWith('./');
    const res = await fetch(
      src,
      isBlobOrRelative ? undefined : { mode: 'cors', cache: 'no-store' }
    );
    if (res.ok) {
      const blob = await res.blob();
      return await blobToDataUrl(blob);
    }
  } catch {
    // fallback to CORS image canvas draw
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth || 1;
        c.height = img.naturalHeight || 1;
        const ctx = c.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0);
        resolve(c.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function waitForImagesLoaded(container: HTMLElement): Promise<void> {
  const imgs = Array.from(container.querySelectorAll('img'));
  await Promise.all(
    imgs.map(async (img) => {
      const src = img.getAttribute('src') || img.currentSrc || '';
      if (!src) return;
      img.removeAttribute('loading');
      const inlined = await resolveImageAsDataUrl(src);
      if (inlined) {
        img.src = inlined;
      }
      if (!img.complete) {
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () =>
            reject(new Error('A poster image failed to load. Re-upload it or choose another image.'));
        });
      }
      if (img.naturalWidth === 0 || img.naturalHeight === 0) {
        throw new Error('A poster image could not be loaded. Re-upload it or choose another image.');
      }
      if (typeof img.decode === 'function') {
        try {
          await img.decode();
        } catch {
          // ignore decode interruptions
        }
      }
    })
  );
}

async function captureElementWithFallback(
  element: HTMLElement,
  width: number,
  height: number,
  pixelRatio: number,
  mode: 'png' | 'jpeg'
): Promise<string> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font loading failures
    }
  }

  const host = document.createElement('div');
  host.style.cssText = [
    'position: fixed',
    'left: 0',
    'top: 0',
    `width: ${width}px`,
    `height: ${height}px`,
    'overflow: hidden',
    'z-index: -9999',
    'pointer-events: none',
    'opacity: 1',
  ].join(';');

  const clone = element.cloneNode(true) as HTMLElement;
  clone.style.transform = 'none';
  clone.style.transformOrigin = 'top left';
  clone.style.width = `${width}px`;
  clone.style.height = `${height}px`;
  // Strip interactive editor-only handles, outlines & toolbars before exporting
  clone.querySelectorAll('[data-editor-only="true"]').forEach((node) => node.remove());
  host.appendChild(clone);
  document.body.appendChild(host);

  try {
    await waitForImagesLoaded(clone);

    const commonOpts = {
      cacheBust: false,
      pixelRatio,
      width,
      height,
      style: {
        transform: 'none',
        transformOrigin: 'top left',
      },
    };

    const runCapture = async (skipFonts: boolean): Promise<string> => {
      if (mode === 'jpeg') {
        return toJpeg(clone, {
          ...commonOpts,
          skipFonts,
          quality: 0.95,
          backgroundColor: '#071B57',
        });
      }
      return toPng(clone, {
        ...commonOpts,
        skipFonts,
      });
    };

    try {
      return await runCapture(false);
    } catch {
      // Retry without cross-origin stylesheet font inlining if external CSS rules reject
      return runCapture(true);
    }
  } finally {
    if (host.parentNode) {
      host.parentNode.removeChild(host);
    }
  }
}

async function composeResizedImage(
  rawDataUrl: string,
  targetW: number,
  targetH: number,
  mimeType: 'image/png' | 'image/jpeg',
  fallbackBg = '#071B57'
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(100, Math.round(targetW));
        canvas.height = Math.max(100, Math.round(targetH));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Unable to prepare the resized poster image.'));
          return;
        }
        ctx.fillStyle = fallbackBg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const scale = Math.min(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
        const drawW = img.naturalWidth * scale;
        const drawH = img.naturalHeight * scale;
        const dx = (canvas.width - drawW) / 2;
        const dy = (canvas.height - drawH) / 2;

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, dx, dy, drawW, drawH);
        resolve(
          mimeType === 'image/jpeg'
            ? canvas.toDataURL('image/jpeg', 0.95)
            : canvas.toDataURL('image/png')
        );
      } catch (error) {
        reject(error);
      }
    };
    img.onerror = () => reject(new Error('Unable to resize the poster image for export.'));
    img.src = rawDataUrl;
  });
}

function getTargetPixelRatio(
  dimensions: PosterDimensions,
  currentWidth: number,
  currentHeight: number
): number {
  const scale = Math.min(
    dimensions.width / currentWidth,
    dimensions.height / currentHeight
  );
  return Math.max(1, Math.min(3, scale));
}

export async function renderElementToPngDataUrl(
  element: HTMLElement,
  dimensions: PosterDimensions
): Promise<string> {
  const currentWidth = element.offsetWidth || dimensions.width;
  const currentHeight = element.offsetHeight || dimensions.height;
  const pixelRatio = getTargetPixelRatio(dimensions, currentWidth, currentHeight);

  const rawPng = await captureElementWithFallback(
    element,
    currentWidth,
    currentHeight,
    pixelRatio,
    'png'
  );

  const aspectDiff =
    dimensions.width !== currentWidth || dimensions.height !== currentHeight;
  if (!aspectDiff) return rawPng;

  const computedBg = window.getComputedStyle(element).backgroundColor;
  const bg =
    computedBg && computedBg !== 'rgba(0, 0, 0, 0)' && computedBg !== 'transparent'
      ? computedBg
      : '#071B57';
  return composeResizedImage(rawPng, dimensions.width, dimensions.height, 'image/png', bg);
}

export async function renderElementToJpgDataUrl(
  element: HTMLElement,
  dimensions: PosterDimensions
): Promise<string> {
  const currentWidth = element.offsetWidth || dimensions.width;
  const currentHeight = element.offsetHeight || dimensions.height;
  const pixelRatio = getTargetPixelRatio(dimensions, currentWidth, currentHeight);

  const aspectDiff =
    dimensions.width !== currentWidth || dimensions.height !== currentHeight;

  if (!aspectDiff) {
    return captureElementWithFallback(element, currentWidth, currentHeight, pixelRatio, 'jpeg');
  }

  const rawPng = await captureElementWithFallback(
    element,
    currentWidth,
    currentHeight,
    pixelRatio,
    'png'
  );
  return composeResizedImage(rawPng, dimensions.width, dimensions.height, 'image/jpeg', '#071B57');
}

export async function downloadPosterPng(
  element: HTMLElement,
  dimensions: PosterDimensions,
  title: string
): Promise<void> {
  const dataUrl = await renderElementToPngDataUrl(element, dimensions);
  triggerDataUrlDownload(
    dataUrl,
    `${sanitizeFileName(title)}-${dimensions.width}x${dimensions.height}.png`
  );
}

export async function downloadPosterJpg(
  element: HTMLElement,
  dimensions: PosterDimensions,
  title: string
): Promise<void> {
  const dataUrl = await renderElementToJpgDataUrl(element, dimensions);
  triggerDataUrlDownload(
    dataUrl,
    `${sanitizeFileName(title)}-${dimensions.width}x${dimensions.height}.jpg`
  );
}

export async function downloadPosterPdf(
  element: HTMLElement,
  dimensions: PosterDimensions,
  title: string
): Promise<void> {
  const dataUrl = await renderElementToPngDataUrl(element, dimensions);
  const orientation = dimensions.width >= dimensions.height ? 'landscape' : 'portrait';
  const pdf = new jsPDF({
    orientation,
    unit: 'px',
    format: [dimensions.width, dimensions.height],
    hotfixes: ['px_scaling'],
  });

  pdf.addImage(dataUrl, 'PNG', 0, 0, dimensions.width, dimensions.height, undefined, 'FAST');
  pdf.save(`${sanitizeFileName(title)}.pdf`);
}

export async function sharePosterNative(
  element: HTMLElement,
  dimensions: PosterDimensions,
  title: string
): Promise<'shared' | 'copied' | 'unsupported'> {
  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      const dataUrl = await renderElementToPngDataUrl(element, dimensions);
      const blob = dataUrlToBlob(dataUrl);
      const file = new File([blob], `${sanitizeFileName(title)}.png`, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title,
          text: `${title} – Seventh Day Fellowship`,
          files: [file],
        });
        return 'shared';
      }
      await navigator.share({
        title,
        text: `${title} – Seventh Day Fellowship`,
      });
      return 'shared';
    } catch {
      return 'unsupported';
    }
  }
  return 'unsupported';
}
