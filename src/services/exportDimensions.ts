import type { PosterDimensions } from '../types';

const MAX_EXPORT_PIXELS = 16_777_216;

export function getHighResolutionDimensions(
  dimensions: PosterDimensions
): PosterDimensions {
  const pixelCount = dimensions.width * dimensions.height;
  const scale = Math.min(2, Math.max(1, Math.sqrt(MAX_EXPORT_PIXELS / pixelCount)));
  const width = Math.floor(dimensions.width * scale);
  const height = Math.floor(dimensions.height * scale);

  return {
    ...dimensions,
    label: `High quality ${width}×${height}`,
    width,
    height,
  };
}
