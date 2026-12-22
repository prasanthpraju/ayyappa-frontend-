import { useCallback, useEffect, useState } from "react";
import { AlertCircle, RefreshCw, UserRound, Users } from "lucide-react";

import type { PageRoute } from "../data/templeData";
import api, { STRAPI_URL } from "../services/api";

const HERO_COVER_IMAGE = "/assets/cover1.jpg";

interface AdministrationPageProps {
  onNavigate?: (page: PageRoute) => void;
}

interface StrapiImage {
  id: number;
  documentId?: string;
  url: string;
  alternativeText?: string | null;
  formats?: {
    thumbnail?: { url?: string };
    small?: { url?: string };
    medium?: { url?: string };
    large?: { url?: string };
  };
}

interface GalleryEntry {
  id: number;
  documentId: string;
  picture: StrapiImage[] | null;
}

interface GalleryResponse {
  data: GalleryEntry[];
}

// =====================================================
// STRAPI ORIGIN (Always strips /api if present)
// =====================================================

const getStrapiOrigin = (): string => {
  try {
    return new URL(STRAPI_URL || "http://localhost:1337").origin;
  } catch {
    return "http://localhost:1337";
  }
};

const STRAPI_ORIGIN = getStrapiOrigin();

const getImageUrl = (media?: StrapiImage | null): string | null => {
  if (!media) return null;

  const url =
    media.formats?.medium?.url ||
    media.formats?.small?.url ||
    media.formats?.large?.url ||
    media.formats?.thumbnail?.url ||
    media.url;

  if (!url) return null;

  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  return `${STRAPI_ORIGIN}/${url.replace(/^\/+/, "")}`;
};

export function AdministrationPage({
  onNavigate: _onNavigate,
}: AdministrationPageProps) {
  const [images, setImages] = useState<{ id: string; url: string; alt: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAdministration = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get<GalleryResponse>(
        "/galleries?populate=*&pagination[page]=1&pagination[pageSize]=100",
        { signal },
      );

      const entries = Array.isArray(response.data?.data) ? response.data.data : [];

      const extractedImages = entries.flatMap((entry) => {
        const pics = Array.isArray(entry.picture) ? entry.picture : [];
        return pics
          .map((pic) => {
            const url = getImageUrl(pic);
            if (!url) return null;
            return {
              id: `${entry.documentId}-${pic.documentId || pic.id}`,
              url,
              alt: pic.alternativeText || "Administration Member",
            };
          })
          .filter((item): item is { id: string; url: string; alt: string } => item !== null);
      });

      setImages(extractedImages);
    } catch (err: any) {
      if (
        err?.name === "CanceledError" ||
        err?.name === "AbortError" ||
        err?.code === "ERR_CANCELED"
      ) {
        return;
      }

      console.error("Administration API Error:", err);

      if (err.response?.status === 403) {
        setError(
          "Access denied. Enable the Gallery find permission in Strapi Public role settings.",
        );
      } else if (err.response?.status === 404) {
        setError(
          "Gallery API not found. Check the Gallery collection API endpoint.",
        );
      } else {
        setError(
          err.response?.data?.error?.message ||
            err.message ||
            "Unable to load administration photos.",
        );
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void fetchAdministration(controller.signal);

    return () => {
      controller.abort();
    };
  }, [fetchAdministration]);

  return (
    <main className="w-full overflow-x-clip bg-surface text-on-surface">
      {/* HERO BANNER */}
      <section className="relative overflow-hidden bg-[#240B0A] pt-28 pb-12 text-white sm:pt-32 sm:pb-16">
        <img
          src={HERO_COVER_IMAGE}
          alt="Sri Ayyappa Kshetram illuminated sanctum and Dwajasthambam"
          className="absolute inset-0 h-full w-full object-cover object-[center_58%]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1E0807]/90 via-[#2D0D0B]/65 to-[#1E0807]/30" />
        <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Temple Administration
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/85 sm:text-base sm:leading-7">
              Stewardship, governance, and community service guiding Sri Ayyappa
              Kshetram.
            </p>
          </div>
        </div>
      </section>

      {/* ADMINISTRATION PHOTOS */}
      <section className="mx-auto w-full max-w-7xl px-3 py-10 sm:px-8 sm:py-20 lg:px-12">
        <div className="border-b border-outline-variant/60 pb-5 sm:pb-6">
          <p className="font-label-md uppercase text-secondary">
            Temple Management
          </p>
          <h2 className="font-headline-lg mt-1.5 text-primary sm:mt-2">
            Our Administration
          </h2>
          <p className="font-body-sm mt-1.5 max-w-2xl text-on-surface-variant">
            Members responsible for the administration, daily operations, and
            development of Sri Ayyappa Kshetram.
          </p>
        </div>

        {/* LOADING (2 per row on mobile) */}
        {loading && (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-lg border border-outline-variant/60 bg-surface-container-lowest animate-pulse sm:rounded-xl"
              >
                <div className="aspect-[3/4] w-full bg-surface-container" />
              </div>
            ))}
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="mx-auto mt-6 max-w-xl rounded-xl border border-red-200 bg-red-50/70 px-5 py-10 text-center sm:mt-8 sm:px-6 sm:py-12">
            <AlertCircle size={34} className="mx-auto text-red-600" />
            <h3 className="font-title-lg mt-3 text-primary">
              Unable to Load Photos
            </h3>
            <p className="font-body-sm mt-1.5 text-on-surface-variant">
              {error}
            </p>
            <button
              type="button"
              onClick={() => void fetchAdministration()}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary-container px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary"
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY */}
        {!loading && !error && images.length === 0 && (
          <div className="mt-6 rounded-xl border border-outline-variant/60 bg-surface-container-lowest px-5 py-14 text-center sm:mt-8 sm:px-6 sm:py-16">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface-container text-secondary">
              <Users size={26} strokeWidth={1.7} />
            </div>
            <h3 className="font-title-lg mt-4 text-primary">
              No Photos Available
            </h3>
            <p className="font-body-sm mt-1.5 text-on-surface-variant">
              Administration photos will be displayed here once published.
            </p>
          </div>
        )}

        {/* PHOTOS GRID (2 per row on mobile, 3 on tablet, 4 on desktop) */}
        {!loading && !error && images.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {images.map((item) => (
              <article
                key={item.id}
                className="group overflow-hidden rounded-lg border border-outline-variant/60 bg-surface-container-lowest shadow-sm transition-all hover:border-secondary-fixed-dim hover:shadow-md sm:rounded-xl"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-surface-container">
                  <img
                    src={item.url}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                      const fallback = event.currentTarget
                        .nextElementSibling as HTMLElement | null;
                      if (fallback) fallback.style.display = "flex";
                    }}
                  />
                  <div
                    className="h-full w-full flex-col items-center justify-center px-2 text-center text-on-surface-variant"
                    style={{ display: "none" }}
                  >
                    <UserRound
                      size={36}
                      strokeWidth={1.4}
                      className="text-secondary/60"
                    />
                    <span className="mt-2 text-[11px] font-medium opacity-75">
                      No Image Available
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}