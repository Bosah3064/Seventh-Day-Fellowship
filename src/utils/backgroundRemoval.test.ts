import { describe, expect, it } from 'vitest';
import { getBackgroundRemovalOutputSize } from './backgroundRemoval';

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
