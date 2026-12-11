import { useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  Droplets,
  Flame,
  Flower2,
  Phone,
  Sparkles as _Sparkles,
} from "lucide-react";

import type { PageRoute } from "../data/templeData";
import { POOJA_SERVICES, TEMPLE_IMAGES } from "../data/templeData";

interface PoojaServicesPageProps {
  onNavigate: (page: PageRoute) => void;
  onBookPooja: (poojaName: string) => void;
}

type CategoryFilter = "all" | "homams" | "abhishekams" | "sevas";

const CATEGORY_TABS: { key: CategoryFilter; label: string }[] = [
  { key: "all", label: "All Poojas (16)" },
  { key: "homams", label: "Homams" },
  { key: "abhishekams", label: "Abhishekams" },
  { key: "sevas", label: "Daily & Special Sevas" },
];

export function PoojaServicesPage({
  onNavigate,
  onBookPooja,
}: PoojaServicesPageProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("all");

  const filteredPoojas = POOJA_SERVICES.filter(
    (p) => selectedCategory === "all" || p.category === selectedCategory,
  );

  const getIconContainerStyle = (
    style: "primary" | "tertiary" | "secondary",
  ) => {
    if (style === "tertiary") return "bg-tertiary/10 text-tertiary";
    if (style === "secondary") return "bg-secondary/15 text-secondary";
    return "bg-surface-container text-primary-container";
  };

  const getBadgeStyle = (style: "primary" | "tertiary" | "secondary") => {
    if (style === "tertiary")
      return "bg-tertiary-fixed text-on-tertiary-fixed";
    if (style === "secondary")
      return "bg-secondary-fixed text-on-secondary-fixed";
    return "bg-surface-container text-secondary";
  };

  const renderCategoryIcon = (category: string) => {
    if (category === "homams") return <Flame size={20} strokeWidth={1.8} />;
    if (category === "abhishekams")
      return <Droplets size={20} strokeWidth={1.8} />;
    return <Flower2 size={20} strokeWidth={1.8} />;
  };

  return (
    <main className="w-full overflow-x-clip bg-surface text-on-surface">
      {/* =====================================================
          01. HERO BANNER
      ===================================================== */}
      <section className="relative flex min-h-[360px] items-center bg-primary pt-28 pb-16 sm:min-h-[420px] sm:pt-32 sm:pb-20">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${TEMPLE_IMAGES.servicesHero}')` }}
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
                Poojas &amp; Seva Directory
              </span>
            </div>

            <h1 className="font-display-lg text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
              Sacred Offerings
            </h1>

            <p className="font-body-lg mt-4 max-w-xl text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
              Poojas and sevas performed in accordance with Kerala Tantric
              traditions at Sri Ayyappa Kshetram, K.K. Nagar.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================
          02. SERVICES DIRECTORY & FILTER TABS
      ===================================================== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-8 sm:py-20 lg:px-12">
        {/* Category Filter Tabs */}
        <div
          aria-label="Pooja Categories"
          role="tablist"
          className="flex gap-2 overflow-x-auto rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-2"
        >
          {CATEGORY_TABS.map((tab) => {
            const isActive = selectedCategory === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(tab.key)}
                className={`shrink-0 cursor-pointer rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                  isActive
                    ? "bg-primary-container text-white"
                    : "text-on-surface-variant hover:bg-surface-container-low hover:text-primary"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Pooja Cards Grid */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredPoojas.map((pooja) => (
            <article
              key={pooja.id}
              className="flex flex-col justify-between rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-5 transition-all hover:border-secondary-fixed-dim hover:shadow-sm sm:p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${getIconContainerStyle(
                      pooja.iconStyle,
                    )}`}
                  >
                    {renderCategoryIcon(pooja.category)}
                  </div>

                  <span
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${getBadgeStyle(
                      pooja.iconStyle,
                    )}`}
                  >
                    {pooja.categoryLabel}
                  </span>
                </div>

                <h2 className="font-title-lg mt-4 text-primary">{pooja.name}</h2>

                <p className="font-body-sm mt-2 text-on-surface-variant">
                  {pooja.description}
                </p>
              </div>

              <div className="mt-6 space-y-3 border-t border-outline-variant/50 pt-4">
                <div className="flex items-center justify-between rounded-lg bg-surface px-3 py-2 text-xs">
                  <span className="font-medium text-on-surface-variant">
                    Offering
                  </span>
                  <span className="text-sm font-bold tabular-nums text-primary-container">
                    {pooja.priceLabel}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onBookPooja(pooja.name)}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-primary-container px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-primary sm:text-sm"
                >
                  <span>Book Pooja</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* =====================================================
          03. SPECIAL ARRANGEMENTS CALLOUT
      ===================================================== */}
    
    </main>
  );
}