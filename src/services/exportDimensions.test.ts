import { describe, expect, it } from 'vitest';
import { getHighResolutionDimensions } from './exportDimensions';

describe('getHighResolutionDimensions', () => {
  it('doubles a vertical poster while preserving its aspect ratio', () => {
    const result = getHighResolutionDimensions({
      presetId: 'tiktok_live',
      label: 'Display',
      width: 1080,
      height: 1920,
    });

    expect(result).toMatchObject({
      width: 2160,
      height: 3840,
      label: 'High quality 2160×3840',
    });
  });

  it('caps the 2× output while preserving a custom poster aspect ratio', () => {
    const result = getHighResolutionDimensions({
      presetId: 'custom',
      label: 'Custom',
      width: 3000,
      height: 3000,
    });

    expect(result.width * result.height).toBeLessThanOrEqual(16_777_216);
    expect(result.width / result.height).toBeCloseTo(1, 3);
  });

  it('does not reduce the resolution of an already-large poster', () => {
    const dimensions = {
      presetId: 'custom' as const,
      label: 'Custom',
      width: 4000,
      height: 5000,
    };

    expect(getHighResolutionDimensions(dimensions)).toMatchObject({
      width: dimensions.width,
      height: dimensions.height,
    });
  });
});
