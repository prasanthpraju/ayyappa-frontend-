import { useCallback, useEffect, useState } from "react";
import { AlertCircle, RefreshCw, UserRound, Users } from "lucide-react";

import type { PageRoute } from "../data/templeData";
import { TEMPLE_IMAGES } from "../data/templeData";
import api, { STRAPI_URL } from "../services/api";

interface AdministrationPageProps {
  onNavigate?: (page: PageRoute) => void;
}

interface GalleryMember {
  id: number | string;
  documentId?: string;
  name: string;
  designation?: string;
  position: number;
  picture: any;
}

interface GalleryResponse {
  data: any[];
  meta?: {
    pagination?: {
      total: number;
    };
  };
}

const getImageUrl = (picture: any): string | null => {
  if (!picture) return null;

  let media = picture;

  if (media?.data !== undefined) {
    media = media.data;
  }

  if (Array.isArray(media)) {
    media = media[0];
  }

  if (!media) return null;

  if (media.attributes) {
    media = media.attributes;
  }

  const url =
    media.formats?.large?.url ||
    media.formats?.medium?.url ||
    media.formats?.small?.url ||
    media.url;

  if (!url) return null;

  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  return `${STRAPI_URL.replace(/\/$/, "")}/${url.replace(/^\//, "")}`;
};

const normalizeMember = (item: any): GalleryMember => {
  const attributes = item.attributes || item;

  return {
    id: item.id ?? item.documentId,
    documentId: item.documentId,
    name: String(attributes.name || "").trim(),
    designation: String(attributes.designation || "").trim(),
    position: Number(attributes.position ?? 0),
    picture: attributes.picture ?? null,
  };
};

export function AdministrationPage({
  onNavigate: _onNavigate,
}: AdministrationPageProps) {
  const [members, setMembers] = useState<GalleryMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAdministration = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Administration uses the Gallery collection (/galleries).
      // This is separate from the /gallery-of-temples collection.
      const response = await api.get<GalleryResponse>(
        "/galleries?populate=picture&pagination[pageSize]=100",
      );

      const formattedMembers = (response.data.data || [])
        .map(normalizeMember)
        .filter((member) => member.name.length > 0)
        .sort((a, b) => a.position - b.position);

      setMembers(formattedMembers);
    } catch (err: any) {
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
            "Unable to load administration members.",
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAdministration();
  }, [fetchAdministration]);

  return (
    <main className="w-full overflow-x-clip bg-surface text-on-surface">
      {/* =====================================================
          01. HERO BANNER
      ===================================================== */}
      <section className="relative flex min-h-[360px] items-center bg-primary pt-28 pb-16 sm:min-h-[420px] sm:pt-32 sm:pb-20">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('${TEMPLE_IMAGES.adminHero}')`,
          }}
          aria-hidden="true"
        />

        {/* Left-only neutral scrim for crisp readability */}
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
              Temple Administration
            </h1>

            <p className="font-body-lg mt-4 max-w-xl text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
              Stewardship, governance, and community service guiding Sri Ayyappa
              Kshetram.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================
          02. ADMINISTRATION MEMBERS
      ===================================================== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-8 sm:py-20 lg:px-12">
        <div className="border-b border-outline-variant/60 pb-6">
          <p className="font-label-md uppercase text-secondary">
            Temple Management
          </p>
          <h2 className="font-headline-lg mt-2 text-primary">
            Our Administration
          </h2>
          <p className="font-body-sm mt-1.5 max-w-2xl text-on-surface-variant">
            Members responsible for the administration, daily operations, and
            development of Sri Ayyappa Kshetram.
          </p>
        </div>

        {/* LOADING SKELETONS */}
        {loading && (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-xl border border-outline-variant/60 bg-surface-container-lowest animate-pulse"
              >
                <div className="aspect-[4/5] w-full bg-surface-container" />
                <div className="flex flex-col items-center gap-2.5 p-5">
                  <div className="h-4 w-3/4 rounded bg-surface-container" />
                  <div className="h-3 w-1/2 rounded bg-surface-container" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ERROR STATE */}
        {!loading && error && (
          <div className="mx-auto mt-8 max-w-xl rounded-xl border border-red-200 bg-red-50/70 px-6 py-12 text-center">
            <AlertCircle size={34} className="mx-auto text-red-600" />
            <h3 className="font-title-lg mt-3 text-primary">
              Unable to Load Members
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

        {/* EMPTY STATE */}
        {!loading && !error && members.length === 0 && (
          <div className="mt-8 rounded-xl border border-outline-variant/60 bg-surface-container-lowest px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface-container text-secondary">
              <Users size={26} strokeWidth={1.7} />
            </div>
            <h3 className="font-title-lg mt-4 text-primary">
              No Members Available
            </h3>
            <p className="font-body-sm mt-1.5 text-on-surface-variant">
              Administration details will be displayed here once published.
            </p>
          </div>
        )}

        {/* MEMBERS GRID */}
        {!loading && !error && members.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {members.map((member) => {
              const imageUrl = getImageUrl(member.picture);

              return (
                <article
                  key={member.documentId || member.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-outline-variant/60 bg-surface-container-lowest transition-all hover:border-secondary-fixed-dim hover:shadow-md"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-container">
                    {imageUrl && (
                      <img
                        src={imageUrl}
                        alt={member.name}
                        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                          const fallback = event.currentTarget
                            .nextElementSibling as HTMLElement | null;
                          if (fallback) fallback.style.display = "flex";
                        }}
                      />
                    )}

                    <div
                      className="h-full w-full flex-col items-center justify-center text-on-surface-variant"
                      style={{ display: imageUrl ? "none" : "flex" }}
                    >
                      <UserRound
                        size={48}
                        strokeWidth={1.4}
                        className="text-secondary/60"
                      />
                      <span className="mt-2 text-xs font-medium opacity-75">
                        No Image Available
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col items-center justify-between border-t border-outline-variant/40 p-5 text-center">
                    <h3 className="font-title-md text-primary">
                      {member.name}
                    </h3>

                    <span className="mt-2.5 inline-block rounded-md bg-surface-container px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-secondary">
                      {member.designation || "Administration Member"}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}