import { useCallback, useEffect, useMemo, useState } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Images,
  AlertCircle,
  Loader2,
  Play,
} from "lucide-react";

// =====================================================
// CONFIGURATION
// =====================================================

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:1337/api"
).replace(/\/+$/, "");

const API_URL = API_BASE.endsWith("/api")
  ? API_BASE
  : `${API_BASE}/api`;

const STRAPI_ORIGIN = new URL(API_URL).origin;

const GALLERY_ENDPOINT = `${API_URL}/gallery-of-temples`;

// =====================================================
// TYPES
// =====================================================

type MediaType = "image" | "video";
type FilterType = "all" | "image" | "video";

interface GalleryItem {
  id: string;
  url: string;
  alt: string;
  type: MediaType;
  mime?: string;
}

interface StrapiMedia {
  id?: number | string;
  documentId?: string;
  url?: string;
  mime?: string;
  alternativeText?: string | null;
  formats?: {
    thumbnail?: { url?: string };
    small?: { url?: string };
    medium?: { url?: string };
    large?: { url?: string };
  };
}

interface StrapiGallery {
  id: number | string;
  documentId?: string;
  [key: string]: any;
}

// =====================================================
// HELPERS
// =====================================================

const getMediaUrl = (url?: string): string => {
  if (!url) return "";

  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  return `${STRAPI_ORIGIN}/${url.replace(/^\/+/, "")}`;
};

const isVideoMedia = (media: StrapiMedia): boolean => {
  if (media.mime?.startsWith("video/")) return true;
  if (!media.url) return false;

  return /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(media.url);
};

// Supports Strapi v4 and v5
const normalizeMedia = (media: any): StrapiMedia[] => {
  if (!media) return [];

  if (media.data !== undefined) {
    media = media.data;
  }

  if (!media) return [];

  const items = Array.isArray(media) ? media : [media];

  return items
    .map((item) => {
      if (!item) return null;

      if (item.attributes) {
        return {
          id: item.id,
          ...item.attributes,
        };
      }

      return item;
    })
    .filter(
      (item): item is StrapiMedia =>
        Boolean(item && item.url)
    );
};

const getOptimizedMediaUrl = (media: StrapiMedia): string => {
  if (isVideoMedia(media)) {
    return getMediaUrl(media.url);
  }

  const url =
    media.formats?.small?.url ||
    media.formats?.medium?.url ||
    media.formats?.thumbnail?.url ||
    media.formats?.large?.url ||
    media.url;

  return getMediaUrl(url);
};

// =====================================================
// EXTRACT PHOTOS & VIDEOS
// =====================================================

const extractGalleryItems = (
  galleries: StrapiGallery[]
): GalleryItem[] => {
  const result: GalleryItem[] = [];

  galleries.forEach((gallery) => {
    const attributes = gallery.attributes || gallery;

    const media =
      attributes.Photo ??
      attributes.photo ??
      attributes.Picture ??
      attributes.picture ??
      attributes.Video ??
      attributes.video ??
      attributes.Media ??
      attributes.media;

    const mediaItems = normalizeMedia(media);

    mediaItems.forEach((item, index) => {
      const url = getOptimizedMediaUrl(item);
      if (!url) return;

      const isVideo = isVideoMedia(item);

      result.push({
        id: `${gallery.documentId || gallery.id}-${item.id || index}`,
        url,
        type: isVideo ? "video" : "image",
        mime: item.mime,
        alt:
          item.alternativeText ||
          (isVideo
            ? "Sri Ayyappa Kshetram Temple Video"
            : "Sri Ayyappa Kshetram Temple Photo"),
      });
    });
  });

  return result;
};

// =====================================================
// GALLERY PAGE
// =====================================================

export default function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const photoCount = useMemo(
    () => items.filter((item) => item.type === "image").length,
    [items]
  );

  const videoCount = useMemo(
    () => items.filter((item) => item.type === "video").length,
    [items]
  );

  const filteredItems = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((item) => item.type === filter);
  }, [items, filter]);

  const handleFilterChange = (nextFilter: FilterType) => {
    setFilter(nextFilter);
    setActiveIndex(null);
  };

  const fetchGallery = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();
      params.set("populate", "*");
      params.set("pagination[page]", "1");
      params.set("pagination[pageSize]", "100");

      const requestUrl = `${GALLERY_ENDPOINT}?${params.toString()}`;
      console.log("Gallery API:", requestUrl);

      const response = await fetch(requestUrl, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        signal,
      });

      const result = await response.json();
      console.log("Gallery API Response:", result);

      if (!response.ok) {
        throw new Error(
          result?.error?.message ||
            `Strapi returned ${response.status}`
        );
      }

      if (!Array.isArray(result.data)) {
        throw new Error("Invalid gallery response from Strapi.");
      }

      const formattedItems = extractGalleryItems(result.data);
      console.log("Extracted gallery items:", formattedItems);

      setItems(formattedItems);
    } catch (err: any) {
      if (err.name === "AbortError") return;

      console.error("Gallery Fetch Error:", err);
      setError(err.message || "Unable to load temple gallery.");
      setItems([]);
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchGallery(controller.signal);
    return () => controller.abort();
  }, [fetchGallery]);

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveIndex(null);
      }
      if (event.key === "ArrowLeft") {
        setActiveIndex((current) => {
          if (current === null || filteredItems.length === 0) return null;
          return (current - 1 + filteredItems.length) % filteredItems.length;
        });
      }
      if (event.key === "ArrowRight") {
        setActiveIndex((current) => {
          if (current === null || filteredItems.length === 0) return null;
          return (current + 1) % filteredItems.length;
        });
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [activeIndex, filteredItems.length]);

  const previousItem = () => {
    setActiveIndex((current) => {
      if (current === null || filteredItems.length <= 1) return current;
      return (current - 1 + filteredItems.length) % filteredItems.length;
    });
  };

  const nextItem = () => {
    setActiveIndex((current) => {
      if (current === null || filteredItems.length <= 1) return current;
      return (current + 1) % filteredItems.length;
    });
  };

  const filterTabs: { key: FilterType; label: string; count: number }[] = [
    { key: "all", label: "All", count: items.length },
    { key: "image", label: "Photos", count: photoCount },
    { key: "video", label: "Videos", count: videoCount },
  ];

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#FBF8EF]">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#390711] py-24 sm:py-32">
        <img
          src="/assets/cover1.jpg"
          alt="Sri Ayyappa Kshetram"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
            Sacred Moments
          </p>
          <h1 className="mt-3 text-3xl font-bold text-white sm:text-5xl">
            Temple Gallery
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/85 sm:text-base">
            Memories and special moments of Sri Ayyappa Kshetram.
          </p>
        </div>
      </section>

      {/* GALLERY SECTION */}
      <section className="mx-auto max-w-7xl px-3 py-9 sm:px-8 sm:py-14 lg:px-12">
        {/* FILTER BAR */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E6DDCC] pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {filterTabs.map((tab) => {
              const isActive = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => handleFilterChange(tab.key)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#650B18] text-white"
                      : "bg-[#EFE8D8] text-[#500B16] hover:bg-[#E4DAC4]"
                  }`}
                >
                  {tab.label}
                  {!loading && !error && (
                    <span
                      className={`ml-1.5 text-xs ${
                        isActive ? "text-amber-200" : "text-[#8A6D4F]"
                      }`}
                    >
                      ({tab.count})
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {!loading && !error && (
            <p className="text-xs text-gray-500">
              Showing {filteredItems.length}{" "}
              {filteredItems.length === 1 ? "item" : "items"}
            </p>
          )}
        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 size={32} className="animate-spin text-[#650B18]" />
            <p className="mt-4 text-sm text-gray-500">
              Loading temple gallery...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="flex flex-col items-center rounded-xl bg-red-50 px-5 py-12 text-center">
            <AlertCircle size={34} className="text-red-600" />
            <h3 className="mt-4 font-semibold text-[#500B16]">
              Unable to load gallery
            </h3>
            <p className="mt-2 max-w-md text-sm text-gray-600">{error}</p>
            <button
              type="button"
              onClick={() => fetchGallery()}
              className="mt-5 flex items-center gap-2 rounded-lg bg-[#650B18] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        )}

        {/* EMPTY */}
        {!loading && !error && filteredItems.length === 0 && (
          <div className="flex flex-col items-center py-16 text-center">
            <Images size={38} className="text-[#A58A65]" />
            <h3 className="mt-4 font-semibold text-[#500B16]">
              {filter === "image"
                ? "No Photos Available"
                : filter === "video"
                ? "No Videos Available"
                : "No Media Available"}
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              {filter === "all"
                ? "Photos and videos will appear here once uploaded to the temple gallery."
                : "Try switching to another filter to view available media."}
            </p>
          </div>
        )}

        {/* MEDIA GRID */}
        {!loading && !error && filteredItems.length > 0 && (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {filteredItems.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Open temple ${item.type} ${index + 1}`}
                className="group relative aspect-[4/3] min-w-0 overflow-hidden rounded-lg bg-[#E9E2D5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#650B18]"
              >
                {item.type === "video" ? (
                  <>
                    <video
                      src={item.url}
                      muted
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={() => {
                        console.error("Failed to load video:", item.url);
                      }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/40">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white">
                        <Play size={20} className="ml-0.5 fill-white" />
                      </span>
                    </span>
                  </>
                ) : (
                  <img
                    src={item.url}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    onError={() => {
                      console.error("Failed to load image:", item.url);
                    }}
                  />
                )}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* LIGHTBOX */}
      {activeIndex !== null && filteredItems[activeIndex] && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95"
          onClick={() => setActiveIndex(null)}
        >
          {/* CLOSE */}
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Close media"
            className="absolute right-3 top-3 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black sm:right-6 sm:top-6"
          >
            <X size={26} />
          </button>

          {/* PREVIOUS */}
          {filteredItems.length > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                previousItem();
              }}
              aria-label="Previous item"
              className="absolute left-2 top-1/2 z-30 -translate-y-1/2 rounded-full bg-black/60 p-2.5 text-white hover:bg-black sm:left-6"
            >
              <ChevronLeft size={28} />
            </button>
          )}

          {/* IMAGE OR VIDEO */}
          {filteredItems[activeIndex].type === "video" ? (
            <video
              key={filteredItems[activeIndex].id}
              src={filteredItems[activeIndex].url}
              controls
              autoPlay
              playsInline
              onClick={(event) => event.stopPropagation()}
              className="max-h-full max-w-full p-2 sm:p-12"
            />
          ) : (
            <img
              key={filteredItems[activeIndex].id}
              src={filteredItems[activeIndex].url}
              alt={filteredItems[activeIndex].alt}
              draggable={false}
              onClick={(event) => event.stopPropagation()}
              className="max-h-full max-w-full select-none object-contain p-2 sm:p-12"
            />
          )}

          {/* NEXT */}
          {filteredItems.length > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                nextItem();
              }}
              aria-label="Next item"
              className="absolute right-2 top-1/2 z-30 -translate-y-1/2 rounded-full bg-black/60 p-2.5 text-white hover:bg-black sm:right-6"
            >
              <ChevronRight size={28} />
            </button>
          )}
        </div>
      )}
    </main>
  );
}