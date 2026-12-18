import { useState } from "react";
import {
  Check,
  Clock3,
  Copy,
  Info,
  MapPin,
  Megaphone,
  Moon,
  Phone,
  Sunrise,
} from "lucide-react";

import {
  EVENING_TIMINGS,
  MORNING_TIMINGS,
  TEMPLE_IMAGES,
} from "../data/templeData";
import { SacredImage } from "../components/SacredImage";

const HERO_COVER_IMAGE = "/assets/cover1.jpg";

const SEASONAL_HIGHLIGHTS = [
  {
    badge: "Nov – Jan",
    badgeClass: "bg-tertiary text-on-tertiary",
    title: "Mandala-Makaravilakku Season",
    desc: "Extended darshan hours, special Neyyabhishekam, and evening Deeparadhana observances throughout the sacred 41-day Mandala-Makaravilakku period.",
    image: TEMPLE_IMAGES.timingsMandala,
  },
  {
    badge: "Monthly",
    badgeClass: "bg-secondary-container text-on-secondary-container",
    title: "Monthly Malayalam Masam Poojas",
    desc: "Special rituals held on the first day of every Malayalam month (Masapirappu), alongside auspicious observances such as Vishu, Karkidakam, and Chingam.",
    image: TEMPLE_IMAGES.timingsMasam,
  },
  {
    badge: "Annual Festival",
    badgeClass: "bg-primary-container text-white",
    title: "Thiru Uthsavam",
    desc: "The annual temple festival featuring Kodiyettam (flag hoisting), traditional percussion, Utsava Bali, and the sacred Aarattu procession.",
    image: TEMPLE_IMAGES.timingsUthsavam,
  },
];

export function TempleTimingsPage() {
  const [copied, setCopied] = useState(false);

  const handleCopyPhone = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText("+91 44 2366 0000");
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <main className="w-full overflow-x-clip bg-surface text-on-surface">
      {/* =====================================================
1. HERO BANNER
      ===================================================== */}
      <section className="relative flex min-h-[380px] items-center bg-primary pt-28 pb-20 sm:min-h-[440px] sm:pt-32 sm:pb-24">
        <div
          className="absolute inset-0 bg-cover bg-[center_58%] bg-no-repeat"
          style={{ backgroundImage: `url('${HERO_COVER_IMAGE}')` }}
          aria-hidden="true"
        />

        {/* Left-only neutral scrim for crisp text */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 via-55% to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-black/25 sm:hidden" />

        <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2.5 rounded-full bg-black/40 px-3.5 py-1.5 backdrop-blur-xs">
              <span className="h-px w-5 bg-secondary-fixed-dim" />
              <span className="font-label-md uppercase text-secondary-fixed-dim">
                Darshan &amp; Pooja Schedule
              </span>
            </div>

            <h1 className="font-display-lg text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
              Temple Timings
            </h1>

            <p className="font-body-lg mt-4 max-w-xl text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
              Daily darshan and pooja schedules at Sri Ayyappa Kshetram, K.K.
              Nagar, following traditional Kerala Tantric customs.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================
02. DAILY SCHEDULE & LOCATION
      ===================================================== */}
      <section className="relative z-10 mx-auto -mt-10 w-full max-w-7xl px-4 pb-16 sm:-mt-12 sm:px-8 sm:pb-24 lg:px-12">
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
          {/* LEFT: DAILY TIMINGS CARD */}
          <div className="flex flex-col justify-between gap-6 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-5 shadow-[0_12px_36px_rgba(70,0,8,0.08)] sm:p-8 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/50 pb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container text-primary-container">
                    <Clock3 size={20} strokeWidth={1.8} />
                  </div>
                  <div>
                    <h2 className="font-headline-sm text-primary">
                      Daily Darshan &amp; Pooja Timings
                    </h2>
                    <p className="text-xs text-on-surface-variant">
                      Open all days of the week
                    </p>
                  </div>
                </div>

                <span className="rounded-md bg-secondary-container/70 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-on-secondary-container">
                  Daily Schedule
                </span>
              </div>

              {/* Morning & Evening Grid */}
              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                {/* Morning */}
                <div className="rounded-xl border border-outline-variant/50 bg-surface p-5">
                  <div className="flex items-center gap-2 border-b border-outline-variant/50 pb-3">
                    <Sunrise size={18} className="text-secondary" />
                    <h3 className="font-title-md text-primary">Morning</h3>
                  </div>

                  <ul className="mt-3 divide-y divide-outline-variant/40 text-sm">
                    {MORNING_TIMINGS.map((row) => (
                      <li
                        key={row.time + row.label}
                        className="flex items-baseline justify-between gap-3 py-2.5 first:pt-1 last:pb-0"
                      >
                        <span className="shrink-0 font-semibold tabular-nums text-primary">
                          {row.time}
                        </span>
                        <span className="text-right text-xs text-on-surface-variant sm:text-sm">
                          {row.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Evening */}
                <div className="rounded-xl border border-outline-variant/50 bg-surface p-5">
                  <div className="flex items-center gap-2 border-b border-outline-variant/50 pb-3">
                    <Moon size={17} className="text-secondary" />
                    <h3 className="font-title-md text-primary">Evening</h3>
                  </div>

                  <ul className="mt-3 divide-y divide-outline-variant/40 text-sm">
                    {EVENING_TIMINGS.map((row) => (
                      <li
                        key={row.time + row.label}
                        className="flex items-baseline justify-between gap-3 py-2.5 first:pt-1 last:pb-0"
                      >
                        <span className="shrink-0 font-semibold tabular-nums text-primary">
                          {row.time}
                        </span>
                        <span className="text-right text-xs text-on-surface-variant sm:text-sm">
                          {row.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Helpline Bar */}
            <div className="flex flex-col justify-between gap-4 rounded-xl border border-outline-variant/50 bg-surface-container-low p-4 sm:flex-row sm:items-center sm:p-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
                  Temple Office Helpline
                </p>
                <p className="mt-0.5 text-lg font-bold tabular-nums text-primary">
                  +91 44 2366 0000
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="tel:+914423660000"
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary-container px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-primary sm:text-sm"
                >
                  <Phone size={15} />
                  <span>Call Office</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-white px-4 py-2.5 text-xs font-semibold text-primary transition-colors hover:bg-surface-container sm:text-sm"
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: LOCATION CARD */}
          <div className="flex flex-col justify-between gap-5 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-5 shadow-[0_12px_36px_rgba(70,0,8,0.08)] sm:p-7 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-label-md uppercase text-secondary">
                  Temple Location
                </span>
                <MapPin size={18} className="text-primary-container" />
              </div>

              <h3 className="font-headline-sm mt-2 text-primary">
                Sri Ayyappa Kshetram
              </h3>

              <p className="font-body-sm mt-2 text-on-surface-variant">
                C.P.W.D Quarters, K.K. Nagar,
                <br />
                Chennai – 600078, Tamil Nadu
              </p>
            </div>

            <div
              className="h-56 w-full rounded-xl border border-outline-variant/50 bg-cover bg-center"
              style={{ backgroundImage: `url('${TEMPLE_IMAGES.timingsMap}')` }}
              role="img"
              aria-label="Map location of C.P.W.D Quarters, K.K. Nagar, Chennai"
            />

            <div className="flex items-start gap-2.5 rounded-lg border border-outline-variant/40 bg-surface p-3.5 text-xs leading-5 text-on-surface-variant">
              <Info size={16} className="mt-0.5 shrink-0 text-secondary" />
              <p>
                Daily darshan, abhishekam, and deeparadhana timings are also
                displayed on the temple notice board at the main entrance.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
03. SEASONAL & FESTIVAL SCHEDULE HIGHLIGHTS
      ===================================================== */}
      <section className="border-t border-outline-variant/50 bg-surface-container-lowest py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-label-md uppercase text-secondary">
                Annual &amp; Monthly Observances
              </p>
              <h2 className="font-headline-lg mt-2 text-primary">
                Seasonal &amp; Festival Schedule Highlights
              </h2>
            </div>

            <p className="font-body-sm max-w-md text-on-surface-variant">
              Exact timings for seasonal poojas, processions, and extended
              darshan hours are announced at the temple notice board.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {SEASONAL_HIGHLIGHTS.map((card) => (
              <article
                key={card.title}
                className="flex flex-col overflow-hidden rounded-xl border border-outline-variant/60 bg-surface transition-all hover:border-secondary-fixed-dim hover:shadow-sm"
              >
                <div className="relative h-52 w-full overflow-hidden bg-surface-container">
                  <SacredImage
                    src={card.image}
                    alt={card.title}
                    className="h-full w-full object-cover"
                    fallbackTitle={card.title}
                  />
                  <span
                    className={`absolute left-4 top-4 rounded-md px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${card.badgeClass}`}
                  >
                    {card.badge}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-5 p-5 sm:p-6">
                  <div>
                    <h3 className="font-title-lg text-primary">{card.title}</h3>
                    <p className="font-body-sm mt-2 text-on-surface-variant">
                      {card.desc}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 border-t border-outline-variant/50 pt-4 text-xs text-on-surface-variant">
                    <Megaphone size={15} className="shrink-0 text-secondary" />
                    <span>
                      Exact timings announced at the temple notice board
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}