import React, { useState } from 'react';
import type { PhotoPosition } from '../types';

interface AutoFitPhotoProps {
  src: string;
  fallbackSrc: string;
  alt: string;
  position?: PhotoPosition;
  className?: string;
  minRatio?: number;
  maxRatio?: number;
  priority?: boolean;
  children?: React.ReactNode;
}

const POS_CLASS: Record<PhotoPosition, string> = {
  top: 'object-top',
  center: 'object-center',
  bottom: 'object-bottom',
};

export const AutoFitPhoto: React.FC<AutoFitPhotoProps> = ({
  src,
  fallbackSrc,
  alt,
  position = 'top',
  className = '',
  minRatio = 0.78,
  maxRatio = 1.65,
  priority = false,
  children,
}) => {
  const [ratio, setRatio] = useState<number>(() =>
    Math.min(maxRatio, Math.max(minRatio, 4 / 3))
  );

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      const natural = img.naturalWidth / img.naturalHeight;
      const clamped = Math.min(maxRatio, Math.max(minRatio, natural));
      setRatio(clamped);
    }
  };

  return (
    <div
      className={`relative w-full overflow-hidden ${className}`}
      style={{ aspectRatio: String(ratio) }}
    >
      <img
        src={src}
        onLoad={handleLoad}
        onError={(e) => {
          const target = e.currentTarget;
          if (target.src !== fallbackSrc) {
            target.src = fallbackSrc;
          }
        }}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        className={`block h-full w-full object-cover ${POS_CLASS[position]}`}
      />
      {children}
    </div>
  );
};
