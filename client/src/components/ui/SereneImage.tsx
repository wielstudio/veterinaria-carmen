import { useState } from 'react';

interface SereneImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  aspectClassName?: string;
  priority?: boolean;
  draggable?: boolean;
}

/**
 * Imagen con relación de aspecto fija (anti-CLS), placeholder suave y fade-in al cargar.
 */
export function SereneImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  aspectClassName = 'aspect-[4/5]',
  priority = false,
  draggable = true,
}: SereneImageProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-[#eae3d5]/60 ${aspectClassName} ${className}`}
    >
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-[#eae3d5]"
        />
      )}
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : undefined}
        draggable={draggable}
        onLoad={() => setLoaded(true)}
        className={`photo-serene h-full w-full object-cover transition-opacity duration-500 ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${imgClassName}`}
      />
    </div>
  );
}
