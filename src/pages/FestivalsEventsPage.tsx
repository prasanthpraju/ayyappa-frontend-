import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Flame,
  Flower2,
  Info,
  Music,
} from "lucide-react";

import {
  PageRoute,
  TEMPLE_IMAGES,
  THIRU_UTHSAVAM_ELEMENTS,
} from "../data/templeData";
import { SacredImage } from "../components/SacredImage";

interface FestivalsEventsPageProps {
  onNavigate: (page: PageRoute) => void;
}

const ANNUAL_CALENDAR = [
  {
    period: "Nov – Jan",
    icon: Flame,
    title: "Mandala Pooja & Makaravilakku",
    desc: "41-day Mandala Vratham featuring daily Neyyabhishekam, Irumudi Kettu ceremonies, and evening Deeparadhana.",
    cta: "Book Seva",
    route: "online-booking" as PageRoute,
  },
  {
    period: "Apr & Aug/Sep",
    icon: Flower2,
    title: "Vishu & Onam Celebrations",
    desc: "Vishukkani dawn darshan, Vishukkaineettam blessings, and Thiruvonam celebrations with Athapookalam and community Sadhya.",
    cta: "View Timings",
    route: "temple-timings" as PageRoute,
  },
  {
    period: "Sep / Oct",
    icon: BookOpen,
    title: "Navaratri & Vidyarambham",
    desc: "Nine nights of Devi worship, Bommai Kolu, Ayudha Pooja, and Vijayadashami Vidyarambham initiation for children.",
    cta: "Register Child",
    route: "online-booking" as PageRoute,
  },
  {
    period: "Monthly • Uthram",
    icon: Music,
    title: "Monthly Bhajanai & Sahasranama Japam",
    desc: "Congregational Ayyappa Bhajanai and Sahasranama parayanam held every month on auspicious star days and Saturdays.",
    cta: "Join Group",
    route: "contact-us" as PageRoute,
  },
];

export function FestivalsEventsPage({ onNavigate }: FestivalsEventsPageProps) {
  const [selectedUthsavamIdx, setSelectedUthsavamIdx] = useState<number>(0);

  const activeItem = THIRU_UTHSAVAM_ELEMENTS[selectedUthsavamIdx];

  return (
    <main className="w-full overflow-x-clip bg-surface text-on-surface">
      {/* =====================================================
          01. HERO BANNER
      ===================================================== */}
      <section className="relative flex min-h-[360px] items-center bg-primary pt-28 pb-16 sm:min-h-[420px] sm:pt-32 sm:pb-20">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${TEMPLE_IMAGES.festivalsHero}')` }}
          aria-hidden="true"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 via-55% to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-black/25 sm:hidden" />

        <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2.5 rounded-full bg-black/40 px-3.5 py-1.5 backdrop-blur-xs">
              <span className="h-px w-5 bg-secondary-fixed-dim" />
              <span className="font-label-md uppercase text-secondary-fixed-dim">
                Festivals &amp; Events
              </span>
            </div>

            <h1 className="font-display-lg text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
              Annual Sacred Celebrations
            </h1>

            <p className="font-body-lg mt-4 max-w-xl text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
              Kerala Tantric rituals, ceremonial processions, and community
              Annadhanam at Sri Ayyappa Kshetram, K.K. Nagar.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================
          02. FEATURED FESTIVAL: THIRU UTHSAVAM
      ===================================================== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-8 sm:py-20 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <div className="space-y-5 lg:col-span-5">
            <div>
              <p className="font-label-md uppercase text-secondary">
                Flagship Seven-Day Festival
              </p>
              <h2 className="font-headline-lg mt-2 text-primary">
                Thiru Uthsavam
              </h2>
            </div>

            <div className="h-0.5 w-14 bg-secondary-fixed-dim" />

            <p className="font-body-md text-on-surface-variant">
              One among five Ayyappan temples in Chennai celebrating the
              seven-day Thiru Uthsavam in full Kerala Tantric tradition—from
              Kodiyettam to the ceremonial Aarattu bath, accompanied by
              Panchavadyam, Chenda Melam, and daily Annadhanam.
            </p>

            <div className="overflow-hidden rounded-xl border border-outline-variant/60 bg-surface-container-lowest">
              <SacredImage
                src={TEMPLE_IMAGES.festivalsUthsavam}
                alt="Traditional Kerala temple ceremonial procession during Thiru Uthsavam"
                className="aspect-[16/10] w-full object-cover"
                fallbackTitle="Thiru Uthsavam"
              />
            </div>
          </div>

          {/* Right Column: 8 Sacred Pillars */}
          <div className="rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-5 sm:p-7 lg:col-span-7">
            <div className="border-b border-outline-variant/50 pb-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
                Eight Sacred Pillars
              </p>
              <h3 className="font-headline-sm mt-1 text-primary">
                Rituals of Thiru Uthsavam
              </h3>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {THIRU_UTHSAVAM_ELEMENTS.map((item, idx) => {
                const isActive = selectedUthsavamIdx === idx;
                return (
                  <button
                    key={item.num}
                    type="button"
                    onClick={() => setSelectedUthsavamIdx(idx)}
                    className={`cursor-pointer rounded-xl border p-4 text-left transition-all ${
                      isActive
                        ? "border-primary-container bg-surface-container-low ring-1 ring-primary-container"
                        : "border-outline-variant/60 bg-surface hover:border-secondary-fixed-dim"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold tabular-nums text-secondary">
                        {item.num}
                      </span>
                      {isActive && (
                        <span className="h-2 w-2 rounded-full bg-primary-container" />
                      )}
                    </div>
                    <h4 className="font-title-md mt-2 text-primary">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-xs leading-5 text-on-surface-variant">
                      {item.sub}
                    </p>
                  </button>
                );
              })}
            </div>

            {activeItem && (
              <div className="mt-5 flex items-start gap-3 rounded-xl bg-primary p-4 text-on-primary sm:p-5">
                <Info
                  size={18}
                  className="mt-0.5 shrink-0 text-secondary-fixed-dim"
                />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-secondary-fixed-dim">
                    {activeItem.title}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-white/90">
                    {activeItem.detail}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================
          03. KODIMARAM PRATHISHTA
      ===================================================== */}
      <section className="bg-tertiary py-14 text-on-tertiary sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-7">
              <p className="font-label-md uppercase text-secondary-fixed-dim">
                Temple Milestone
              </p>

              <h2 className="font-display-lg text-white">
                Kodimaram Prathishta
              </h2>

              <div className="flex flex-wrap items-center gap-3 text-sm text-tertiary-fixed">
                <span className="inline-flex items-center gap-2 font-semibold tabular-nums text-white">
                  <CalendarDays
                    size={16}
                    className="text-secondary-fixed-dim"
                  />
                  22 June 2026
                </span>
                <span className="text-secondary-fixed-dim">&bull;</span>
                <span>Sri Ayyappa Kshetram, K.K. Nagar</span>
              </div>

              <p className="font-body-md max-w-2xl text-tertiary-fixed">
                Consecration of the sacred flagstaff (Kodimaram) with Vedic
                homams, Kalashabhishekam, and Tantric Prathishta rites,
                commemorated annually on Kodimaram Prathishta Vardhanthi.
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate("online-booking")}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-secondary-fixed-dim px-6 py-3 text-sm font-semibold text-on-secondary-fixed transition-colors hover:bg-secondary-container"
                >
                  <span>Sponsor Prathishta Seva</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-white/10 bg-tertiary-container">
                <SacredImage
                  src={TEMPLE_IMAGES.festivalsKodimaram}
                  alt="Ornate golden temple Kodimaram flagstaff"
                  className="aspect-[4/3] w-full object-cover lg:aspect-[5/4]"
                  fallbackTitle="Kodimaram Prathishta"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          04. ANNUAL DEVOTIONAL CALENDAR
      ===================================================== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-8 sm:py-20 lg:px-12">
        <div className="max-w-2xl">
          <p className="font-label-md uppercase text-secondary">
            Year-Round Observances
          </p>
          <h2 className="font-headline-lg mt-2 text-primary">
            Annual Devotional Calendar
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {ANNUAL_CALENDAR.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-outline-variant/60 bg-surface-container-lowest transition-all hover:border-secondary-fixed-dim hover:shadow-sm"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between gap-4">
                    <span className="rounded-md bg-surface-container px-2.5 py-1 text-xs font-semibold tabular-nums text-secondary">
                      {item.period}
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container text-primary-container">
                      <Icon size={19} strokeWidth={1.8} />
                    </div>
                  </div>

                  <h3 className="font-title-lg mt-4 text-primary">
                    {item.title}
                  </h3>
                  <p className="font-body-sm mt-2 text-on-surface-variant">
                    {item.desc}
                  </p>
                </div>

                <div className="border-t border-outline-variant/50 bg-surface-container-low px-6 py-3.5">
                  <button
                    type="button"
                    onClick={() => onNavigate(item.route)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary-container transition-colors hover:text-secondary"
                  >
                    <span>{item.cta}</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}