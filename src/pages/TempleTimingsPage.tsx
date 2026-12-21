import {
  Clock3,
  Info,
  MapPin,
  Moon,
  Sunrise,
} from "lucide-react";


const HERO_COVER_IMAGE = "/assets/cover1.jpg";

const MORNING_TIMINGS = [
  { time: "5:30 AM", label: "Nada Open" },
  { time: "5:45 AM", label: "Abhishekam" },
  { time: "6:15 AM", label: "Ganapathi Homam" },
  { time: "7:00 AM", label: "Usha Pooja" },
  { time: "9:45 AM", label: "Ucha Pooja" },
  { time: "10:00 AM", label: "Nada Close" },
];

const EVENING_TIMINGS = [
  { time: "5:30 PM", label: "Nada Open" },
  { time: "6:15 PM", label: "Deeparadhanai" },
  { time: "7:45 PM", label: "Athazha Pooja" },
  { time: "8:00 PM", label: "Harivarasanam" },
  { time: "8:15 PM", label: "Nada Close" },
];

const GOOGLE_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=26Q4%2BFCM%2C+Doctor+Natesan+Salai%2C+CPWD+Staff+Quarters%2C+Kalinga+Colony%2C+Ashok+Nagar%2C+Chennai+600078";

const GOOGLE_MAPS_EMBED_URL =
  "https://www.google.com/maps?q=26Q4%2BFCM%2C+Doctor+Natesan+Salai%2C+CPWD+Staff+Quarters%2C+Kalinga+Colony%2C+Ashok+Nagar%2C+Chennai+600078&output=embed";


export function TempleTimingsPage() {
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

            <div className="h-64 w-full overflow-hidden rounded-xl border border-outline-variant/50 bg-surface">
              <iframe
                title="Sri Ayyappa Kshetram Google Maps location"
                src={GOOGLE_MAPS_EMBED_URL}
                className="h-full w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>

            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary-container px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary"
            >
              <MapPin size={16} />
              Get Directions on Google Maps
            </a>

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


    </main>
  );
}