import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Images,
  Loader2,
  Maximize2,
  RefreshCw,
} from "lucide-react";

import { GalleryPhoto, TEMPLE_IMAGES } from "../data/templeData";
import { SacredImage } from "../components/SacredImage";
import { GalleryLightbox } from "../components/GalleryLightbox";

const STRAPI_URL = (
  import.meta.env.VITE_API_URL 
).replace(/\/$/, "");

const IMAGE_URL = 
  "https://api.sriayyappakshetram.com"



interface StrapiImage {
  id: number;
  url: string;
  alternativeText?: string | null;
  formats?: {
    large?: { url?: string };
    medium?: { url?: string };
    small?: { url?: string };
  };
}

interface TempleGallery {
  id: number;
  documentId: string;
  Name: string;
  Photo: StrapiImage[] | null;
}

interface GalleryApiResponse {
  data: TempleGallery[];
  meta?: {
    pagination?: {
      total: number;
    };
  };
}

const getImageUrl = (url?: string): string => {
  if (!url) return "";

  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  return `${IMAGE_URL}/${url.replace(/^\//, "")}`;
};

export default function GalleryPage() {
  const [galleries, setGalleries] = useState<TempleGallery[]>([]);
  const [activeCollection, setActiveCollection] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const fetchGalleries = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError(null);

      const query = new URLSearchParams({
        "populate[Photo]": "true",
        "pagination[pageSize]": "100",
      });

      const response = await fetch(
        `${STRAPI_URL}/gallery-of-temples?${query.toString()}`,
        { signal },
      );

      const result: GalleryApiResponse = await response.json();

      if (!response.ok) {
        throw new Error(
          (result as any)?.error?.message || "Failed to fetch temple gallery.",
        );
      }

      setGalleries(result.data || []);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;

      console.error("Temple Gallery API Error:", err);

      setError(
        err instanceof Error ? err.message : "Unable to load gallery photos.",
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void fetchGalleries(controller.signal);
    return () => controller.abort();
  }, [fetchGalleries]);

  const allPhotos: GalleryPhoto[] = useMemo(() => {
    return galleries.flatMap((gallery) =>
      (gallery.Photo || [])
        .filter((photo) => photo?.url)
        .map((photo, index) => {
          const imageUrl =
            photo.formats?.large?.url ||
            photo.formats?.medium?.url ||
            photo.formats?.small?.url ||
            photo.url;

          return {
            id: `${gallery.documentId}-${photo.id}`,
            title: gallery.Name,
            category: "Poojas" as const,
            homeFilterKey: gallery.documentId,
            year: "",
            description: gallery.Name,
            imageUrl: getImageUrl(imageUrl),
            alt: photo.alternativeText || gallery.Name,
            heightClass:
              index % 3 === 0
                ? "h-64 sm:h-72"
                : index % 3 === 1
                  ? "h-72 sm:h-88"
                  : "h-60 sm:h-64",
          };
        }),
    );
  }, [galleries]);

  const visiblePhotos = useMemo(() => {
    if (activeCollection === "all") return allPhotos;
    return allPhotos.filter((photo) => photo.homeFilterKey === activeCollection);
  }, [allPhotos, activeCollection]);

  return (
    <main className="w-full overflow-x-clip bg-surface text-on-surface">
      {/* =====================================================
          01. HERO SECTION
      ===================================================== */}
      <section className="relative flex min-h-[360px] items-center bg-primary pt-28 pb-16 sm:min-h-[420px] sm:pt-32 sm:pb-20">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('${TEMPLE_IMAGES.galleryHero}')`,
          }}
          aria-hidden="true"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 via-55% to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-black/25 sm:hidden" />

        <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2.5 rounded-full bg-black/40 px-3.5 py-1.5 backdrop-blur-xs">
              <span className="h-px w-5 bg-secondary-fixed-dim" />
              <span className="font-label-md uppercase text-secondary-fixed-dim">
                Est. 1973 &bull; K.K. Nagar, Chennai
              </span>
            </div>

            <h1 className="font-display-lg text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
              Temple Gallery
            </h1>

            <p className="font-body-lg mt-4 max-w-xl text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
              A visual chronicle of devotion, traditional Kerala temple
              architecture, and annual festivals at Sri Ayyappa Kshetram, K.K.
              Nagar.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================
          02. GALLERY CONTENT
      ===================================================== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        {/* Heading */}
        <div className="border-b border-outline-variant/60 pb-6">
          <p className="font-label-md uppercase text-secondary">
            Sacred Moments
          </p>
          <h2 className="font-headline-lg mt-2 text-primary">
            Temple Memories
          </h2>
        </div>

        {/* Collection Filter Pills */}
        {!loading && !error && galleries.length > 1 && (
          <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
            <button
              type="button"
              onClick={() => {
                setActiveCollection("all");
                setLightboxIndex(null);
              }}
              className={`shrink-0 cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                activeCollection === "all"
                  ? "bg-primary-container text-white"
                  : "border border-outline-variant/60 bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low hover:text-primary"
              }`}
            >
              All
            </button>

            {galleries.map((gallery) => {
              const hasPhotos = (gallery.Photo || []).some((p) => p?.url);
              if (!hasPhotos) return null;
              const isActive = activeCollection === gallery.documentId;

              return (
                <button
                  key={gallery.documentId}
                  type="button"
                  onClick={() => {
                    setActiveCollection(gallery.documentId);
                    setLightboxIndex(null);
                  }}
                  className={`shrink-0 cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-primary-container text-white"
                      : "border border-outline-variant/60 bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low hover:text-primary"
                  }`}
                >
                  {gallery.Name}
                </button>
              );
            })}
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Loader2
              size={30}
              className="animate-spin text-primary-container"
            />
            <p className="font-body-sm mt-3 text-on-surface-variant">
              Loading temple gallery...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50/70 px-6 py-16 text-center">
            <AlertCircle size={36} className="text-red-600" />
            <h3 className="font-title-lg mt-4 text-primary">
              Unable to Load Gallery
            </h3>
            <p className="font-body-sm mt-1.5 max-w-md text-on-surface-variant">
              {error}
            </p>
            <button
              type="button"
              onClick={() => void fetchGalleries()}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary-container px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary"
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && visiblePhotos.length === 0 && (
          <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-outline-variant/60 bg-surface-container-lowest px-6 py-20 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-container text-secondary">
              <Images size={26} strokeWidth={1.7} />
            </div>
            <h3 className="font-title-lg mt-4 text-primary">
              No Photos Available
            </h3>
            <p className="font-body-sm mt-1.5 text-on-surface-variant">
              Temple gallery photos will appear here once uploaded.
            </p>
          </div>
        )}

        {/* MASONRY PHOTO GRID */}
        {!loading && !error && visiblePhotos.length > 0 && (
          <div className="mt-8 columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
            {visiblePhotos.map((photo, index) => (
              <article
                key={photo.id}
                className="group break-inside-avoid overflow-hidden rounded-xl border border-outline-variant/60 bg-surface-container-lowest transition-all hover:border-secondary-fixed-dim hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="relative block w-full cursor-pointer overflow-hidden text-left focus:outline-none"
                  aria-label={`Open full view for ${photo.title}`}
                >
                  <SacredImage
                    src={photo.imageUrl}
                    alt={photo.alt}
                    className={`w-full ${photo.heightClass} object-cover transition-transform duration-500 group-hover:scale-105`}
                    fallbackTitle={photo.title}
                  />

                  <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white opacity-0 backdrop-blur-xs transition-opacity duration-200 group-hover:opacity-100">
                    <Maximize2 size={14} />
                  </span>
                </button>

                <div className="border-t border-outline-variant/40 px-4 py-3.5">
                  <h3 className="text-sm font-semibold text-primary">
                    {photo.title}
                  </h3>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* LIGHTBOX */}
      <GalleryLightbox
        photos={visiblePhotos}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </main>
  );
}