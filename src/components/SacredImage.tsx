import { useState } from 'react';

interface SacredImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SacredImage({ src, alt, className = '', fallbackTitle }: SacredImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-primary via-primary-container to-tertiary text-secondary-fixed p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="material-symbols-outlined icon-filled text-[32px] mb-2 opacity-90">
          temple_hindu
        </span>
        {fallbackTitle && (
          <span className="font-headline-sm text-sm text-secondary-fixed leading-snug">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
