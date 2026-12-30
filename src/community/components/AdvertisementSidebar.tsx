import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, Play, ChevronLeft, ChevronRight } from "lucide-react";
import type { CommunityAdvertisement } from "../types/community";
import {
  getCommunityAdvertisements,
  getMediaUrl,
} from "../services/communityApi";

interface AdvertisementSidebarProps {
  refreshKey?: number;
}

export default function AdvertisementSidebar({
  refreshKey = 0,
}: AdvertisementSidebarProps) {
  const [advertisements, setAdvertisements] = useState<
    CommunityAdvertisement[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const loadAdvertisements = useCallback(async () => {
    try {
      const data = await getCommunityAdvertisements();
      setAdvertisements(data);
    } catch (error) {
      console.error("Advertisement loading failed:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAdvertisements();
  }, [loadAdvertisements, refreshKey]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void loadAdvertisements();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [loadAdvertisements]);

  useEffect(() => {
    if (activeIndex === null) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [activeIndex]);

  const activeStory =
    activeIndex !== null ? advertisements[activeIndex] ?? null : null;

  const activeMedia = Array.isArray(activeStory?.media)
    ? activeStory.media
    : [];

  const goNext = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null) return null;
      return prev < advertisements.length - 1 ? prev + 1 : 0;
    });
  }, [advertisements.length]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null) return null;
      return prev > 0 ? prev - 1 : advertisements.length - 1;
    });
  }, [advertisements.length]);

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "Escape") setActiveIndex(null);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, goNext, goPrev]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchEndX.current = null;
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;

    const distance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 50;

    if (distance > minSwipeDistance) {
      goNext();
    } else if (distance < -minSwipeDistance) {
      goPrev();
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  if (loading || advertisements.length === 0) {
    return null;
  }

  return (
    <>
      <div className="w-full">
        {/* Mobile & Tablet: Instagram Story-style circular row */}
        <div className="flex gap-3 overflow-x-auto pb-2 pt-1 lg:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {advertisements.map((ad, index) => {
            const media = Array.isArray(ad.media) ? ad.media : [];
            const firstFile = media[0];
            const mediaUrl = getMediaUrl(firstFile?.url);
            const isVideo = firstFile?.mime?.startsWith("video/");

            return (
              <button
                key={ad.documentId || ad.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                className="flex w-[74px] shrink-0 flex-col items-center gap-1.5 text-center focus:outline-none"
              >
                <div className="relative rounded-full bg-gradient-to-tr from-[#681d28] via-[#d4a33c] to-[#f4d58a] p-[2.5px] shadow-sm transition-transform active:scale-95">
                  <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-white bg-[#f8f4ef]">
                    {mediaUrl ? (
                      isVideo ? (
                        <>
                          <video
                            src={mediaUrl}
                            muted
                            playsInline
                            preload="metadata"
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                            <Play
                              size={16}
                              className="fill-white text-white drop-shadow"
                            />
                          </div>
                        </>
                      ) : (
                        <img
                          src={mediaUrl}
                          alt={firstFile?.alternativeText || ad.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      )
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#f3e9e5] text-xs font-bold text-[#681d28]">
                        {ad.title?.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                </div>

                <span className="w-full truncate text-center text-[11px] font-medium leading-tight text-gray-700">
                  {ad.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Desktop: Clean, balanced stacked cards */}
        <div className="hidden space-y-4 lg:block">
          {advertisements.map((ad, index) => {
            const media = Array.isArray(ad.media) ? ad.media : [];

            return (
              <article
                key={ad.documentId || ad.id}
                onClick={() => setActiveIndex(index)}
                className="group w-full cursor-pointer overflow-hidden rounded-2xl border border-[#e7ddd2] bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="border-b border-[#f3ece3] px-3.5 py-2.5 text-center">
                  <h3 className="truncate text-center text-xs font-bold tracking-wide text-[#42131b]">
                    {ad.title}
                  </h3>
                </div>

                {media.map((file) => {
                  const mediaUrl = getMediaUrl(file.url);
                  if (!mediaUrl) return null;

                  const isVideo = file.mime?.startsWith("video/");

                  return (
                    <div
                      key={file.id}
                      className="w-full overflow-hidden bg-[#f8f4ef]"
                    >
                      {isVideo ? (
                        <video
                          src={mediaUrl}
                          controls
                          muted
                          playsInline
                          loop
                          preload="metadata"
                          onClick={(e) => e.stopPropagation()}
                          className="block max-h-[200px] w-full bg-black object-contain"
                        />
                      ) : (
                        <img
                          src={mediaUrl}
                          alt={file.alternativeText || ad.title}
                          loading="lazy"
                          onError={(event) => {
                            console.error(
                              "Advertisement image failed:",
                              mediaUrl,
                            );
                            event.currentTarget.style.display = "none";
                          }}
                          className="block max-h-[200px] min-h-[110px] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      )}
                    </div>
                  );
                })}
              </article>
            );
          })}
        </div>
      </div>

      {/* Full-Screen Story Viewer Portal */}
      {activeStory &&
        activeIndex !== null &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 p-3 sm:p-6"
            onClick={() => setActiveIndex(null)}
          >
            <div
              className="relative flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-[#141414] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              {advertisements.length > 1 && (
                <div className="flex gap-1 px-3 pt-3">
                  {advertisements.map((ad, idx) => (
                    <div
                      key={ad.documentId || ad.id}
                      className={`h-1 flex-1 rounded-full transition-colors ${
                        idx <= activeIndex ? "bg-[#f4d58a]" : "bg-white/25"
                      }`}
                    />
                  ))}
                </div>
              )}

              <div className="relative flex items-center justify-center border-b border-white/10 px-12 py-3">
                <h3 className="truncate text-center text-sm font-semibold text-white">
                  {activeStory.title}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  aria-label="Close"
                  className="absolute right-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="relative flex flex-1 flex-col items-center justify-center gap-3 overflow-y-auto p-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {activeMedia.map((file) => {
                  const mediaUrl = getMediaUrl(file.url);
                  if (!mediaUrl) return null;

                  const isVideo = file.mime?.startsWith("video/");

                  return isVideo ? (
                    <video
                      key={`${activeStory.id}-${file.id}`}
                      src={mediaUrl}
                      controls
                      autoPlay
                      playsInline
                      className="max-h-[70vh] w-full rounded-xl bg-black object-contain"
                    />
                  ) : (
                    <img
                      key={`${activeStory.id}-${file.id}`}
                      src={mediaUrl}
                      alt={file.alternativeText || activeStory.title}
                      className="max-h-[70vh] w-full select-none rounded-xl object-contain"
                      draggable={false}
                    />
                  );
                })}

                {advertisements.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous story"
                      className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition hover:bg-black/75"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next story"
                      className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition hover:bg-black/75"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}