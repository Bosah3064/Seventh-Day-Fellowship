import { describe, expect, it } from 'vitest';
import {
  getBackgroundRemovalOutputSize,
  hasVisibleSubjectAlpha,
  refineBackgroundMaskAlpha,
} from './backgroundRemoval';

describe('getBackgroundRemovalOutputSize', () => {
  it('preserves the full resolution of typical poster photographs', () => {
    expect(getBackgroundRemovalOutputSize(4032, 3024)).toEqual({
      width: 4032,
      height: 3024,
    });
  });

  it('limits very large outputs without changing their aspect ratio', () => {
    const result = getBackgroundRemovalOutputSize(10000, 5000);

    expect(Math.max(result.width, result.height)).toBeLessThanOrEqual(8192);
    expect(result.width * result.height).toBeLessThanOrEqual(20_000_000);
    expect(result.width / result.height).toBeCloseTo(2, 3);
  });

  it('rejects invalid source dimensions', () => {
    expect(() => getBackgroundRemovalOutputSize(0, 100)).toThrow(RangeError);
  });
});

describe('refineBackgroundMaskAlpha', () => {
  it('removes detached mask specks while keeping supported soft edges', () => {
    const width = 12;
    const height = 12;
    const pixels = new Uint8ClampedArray(width * height * 4);
    const setAlpha = (x: number, y: number, alpha: number) => {
      pixels[(y * width + x) * 4 + 3] = alpha;
    };

    for (let y = 4; y <= 7; y++) {
      for (let x = 4; x <= 7; x++) setAlpha(x, y, 255);
    }
    setAlpha(3, 5, 140);
    setAlpha(0, 0, 255);

    const refined = refineBackgroundMaskAlpha(pixels, width, height);

    expect(refined[0]).toBe(0);
    expect(refined[5 * width + 3]).toBeGreaterThan(0);
    expect(refined[5 * width + 5]).toBe(255);
  });
});

describe('hasVisibleSubjectAlpha', () => {
  it('rejects empty or nearly transparent cutout masks', () => {
    expect(hasVisibleSubjectAlpha(new Uint8ClampedArray(128 * 128))).toBe(false);
  });

  it('accepts a cutout with a visible subject region', () => {
    const alpha = new Uint8ClampedArray(128 * 128);
    alpha.fill(255, 40 * 128 + 40, 88 * 128 + 88);

    expect(hasVisibleSubjectAlpha(alpha)).toBe(true);
  });
});
