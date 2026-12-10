import { describe, expect, it } from 'vitest';
import { createPosterPngZipBlob } from './exportService';

describe('createPosterPngZipBlob', () => {
  it('creates a ZIP containing the requested PNG bytes', async () => {
    const zip = await createPosterPngZipBlob([
      {
        filename: 'poster-one.png',
        blob: new Blob(['123456789'], { type: 'image/png' }),
      },
    ]);
    const bytes = new Uint8Array(await zip.arrayBuffer());
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const filenameLength = view.getUint16(26, true);
    const filename = new TextDecoder().decode(bytes.slice(30, 30 + filenameLength));
    const contentOffset = 30 + filenameLength;

    expect(view.getUint32(0, true)).toBe(0x04034b50);
    expect(view.getUint32(14, true)).toBe(0xcbf43926);
    expect(filename).toBe('poster-one.png');
    expect(new TextDecoder().decode(bytes.slice(contentOffset, contentOffset + 9))).toBe(
      '123456789'
    );
    expect(view.getUint32(bytes.length - 22, true)).toBe(0x06054b50);
    expect(view.getUint16(bytes.length - 14, true)).toBe(1);
  });

  it('rejects empty batches', async () => {
    await expect(createPosterPngZipBlob([])).rejects.toThrow(
      'Select at least one poster to download.'
    );
  });
});
