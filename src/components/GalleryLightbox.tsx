import { useEffect } from 'react';
import { GalleryPhoto } from '../data/templeData';
import { SacredImage } from './SacredImage';

interface GalleryLightboxProps {
  photos: GalleryPhoto[];
  currentIndex: number | null;
  onClose: () => void;
  onChangeIndex: (newIndex: number) => void;
}

export function GalleryLightbox({
  photos,
  currentIndex,
  onClose,
  onChangeIndex,
}: GalleryLightboxProps) {
  useEffect(() => {
    if (currentIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') {
        onChangeIndex((currentIndex - 1 + photos.length) % photos.length);
      }
      if (e.key === 'ArrowRight') {
        onChangeIndex((currentIndex + 1) % photos.length);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [currentIndex, photos.length, onClose, onChangeIndex]);

  if (currentIndex === null || !photos[currentIndex]) return null;

  const photo = photos[currentIndex];

  return (
    <div
      aria-labelledby="lightbox-title"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-background/90 backdrop-blur-md p-space-md sm:p-space-xl"
      role="dialog"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl bg-surface rounded-xl overflow-hidden shadow-2xl flex flex-col lg:flex-row">
        <button
          aria-label="Close preview"
          className="absolute top-space-md right-space-md z-20 w-10 h-10 rounded-full bg-primary text-on-primary hover:bg-primary-container flex items-center justify-center shadow-md transition-colors cursor-pointer"
          type="button"
          onClick={onClose}
        >
          <span className="material-symbols-outlined">close</span>
        </button>

        <div className="relative lg:w-2/3 bg-on-background flex items-center justify-center min-h-[300px] lg:min-h-[520px]">
          <SacredImage
            src={photo.imageUrl}
            alt={photo.title}
            className="w-full h-full max-h-[75vh] object-contain"
            fallbackTitle={photo.title}
          />
          {photos.length > 1 && (
            <>
              <button
                aria-label="Previous image"
                className="absolute left-space-md top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-surface/90 text-primary hover:bg-secondary-container hover:text-on-secondary-container flex items-center justify-center shadow-md transition-colors cursor-pointer"
                type="button"
                onClick={() =>
                  onChangeIndex((currentIndex - 1 + photos.length) % photos.length)
                }
              >
                <span className="material-symbols-outlined">chevron_left</span>
              </button>
              <button
                aria-label="Next image"
                className="absolute right-space-md top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-surface/90 text-primary hover:bg-secondary-container hover:text-on-secondary-container flex items-center justify-center shadow-md transition-colors cursor-pointer"
                type="button"
                onClick={() => onChangeIndex((currentIndex + 1) % photos.length)}
              >
                <span className="material-symbols-outlined">chevron_right</span>
              </button>
            </>
          )}
        </div>

        <div className="lg:w-1/3 p-space-lg sm:p-space-xl flex flex-col justify-between bg-surface-container-low gap-space-lg">
          <div>
            <span className="inline-block bg-secondary-container text-on-secondary-container font-label-md uppercase px-space-sm py-space-xs rounded-lg mb-space-md">
              {photo.category}
            </span>
            <h2 className="font-headline-md text-primary mb-space-sm" id="lightbox-title">
              {photo.title}
            </h2>
            <p className="font-body-md text-on-surface-variant">{photo.description}</p>
          </div>

          <div className="bg-surface-container rounded-lg p-space-md flex items-center justify-between">
            <div className="flex items-center gap-space-xs text-on-surface-variant">
              <span className="material-symbols-outlined text-[18px] text-secondary">
                calendar_month
              </span>
              <span className="font-label-md uppercase">
                Archive <span className="tabular-nums">{photo.year}</span>
              </span>
            </div>
            <span className="font-label-md text-primary tabular-nums">
              {currentIndex + 1} / {photos.length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
