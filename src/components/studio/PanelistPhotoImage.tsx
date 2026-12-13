import type * as React from 'react';
import { useState } from 'react';
import type { PosterImageCrop } from '../../types';

export const MIN_PANELIST_PHOTO_ZOOM = 0.25;
export const MAX_PANELIST_PHOTO_ZOOM = 5.5;

export const getPanelistPhotoPanLimits = (
  zoom: number,
  imageAspectRatio: number
): { x: number; y: number } => {
  const aspectRatio =
    Number.isFinite(imageAspectRatio) && imageAspectRatio > 0 ? imageAspectRatio : 1;
  const safeZoom = Math.max(MIN_PANELIST_PHOTO_ZOOM, Math.min(MAX_PANELIST_PHOTO_ZOOM, zoom));
  const imageWidthScale = Math.max(1, aspectRatio) * safeZoom;
  const imageHeightScale = Math.max(1, 1 / aspectRatio) * safeZoom;

  return {
    x: Math.max(0, ((imageWidthScale - 1) / 2) * 100),
    y: Math.max(0, ((imageHeightScale - 1) / 2) * 100),
  };
};

interface PanelistPhotoImageProps {
  src: string;
  alt: string;
  crop?: PosterImageCrop;
  className?: string;
  onImageAspectChange?: (aspectRatio: number) => void;
}

export const PanelistPhotoImage: React.FC<PanelistPhotoImageProps> = ({
  src,
  alt,
  crop,
  className = '',
  onImageAspectChange,
}) => {
  const [aspectRatio, setAspectRatio] = useState(1);
  const zoom = Math.max(
    MIN_PANELIST_PHOTO_ZOOM,
    Math.min(MAX_PANELIST_PHOTO_ZOOM, crop?.zoom ?? 1.5)
  );
  const panLimits = getPanelistPhotoPanLimits(zoom, aspectRatio);
  const offsetX = Math.max(-panLimits.x, Math.min(panLimits.x, crop?.offsetX ?? 0));
  const offsetY = Math.max(-panLimits.y, Math.min(panLimits.y, crop?.offsetY ?? 0));

  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      className={`absolute max-w-none select-none ${className}`}
      style={{
        left: `calc(50% + ${offsetX}%)`,
        top: `calc(50% + ${offsetY}%)`,
        width: `${Math.max(1, aspectRatio) * 100}%`,
        height: `${Math.max(1, 1 / aspectRatio) * 100}%`,
        transform: `translate(-50%, -50%) scale(${zoom})`,
        transformOrigin: 'center center',
      }}
      onLoad={(event) => {
        const { naturalWidth, naturalHeight } = event.currentTarget;
        if (naturalWidth === 0 || naturalHeight === 0) return;
        const nextAspectRatio = naturalWidth / naturalHeight;
        setAspectRatio(nextAspectRatio);
        onImageAspectChange?.(nextAspectRatio);
      }}
    />
  );
};
