import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Flame,
  HeartHandshake,
  Music,
} from "lucide-react";

import {
  PageRoute,
  SACRED_STRUCTURES,
  TEMPLE_IMAGES,
} from "../data/templeData";
import { SacredImage } from "../components/SacredImage";

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
}

const FALLBACK_TEMPLE_IMAGE =
  "https://templesinkerala.org/uploads/2024/10/1728456602_82fea7d738898df53001.jpg";

interface StatItem {
  target: number;
  suffix?: string;
  startFrom?: number;
  label: string;
  sublabel: string;
}

const TEMPLE_STATS: StatItem[] = [
  {
    target: 1973,
    startFrom: 1940,
    label: "Year Established",
    sublabel: "Founded as a Bhajana Madam",
  },
  {
    target: 50,
    suffix: "+",
    label: "Years of Worship",
    sublabel: "Unbroken daily rituals",
  },
  {
    target: 8,
    label: "Sacred Structures",
    sublabel: "Traditional Kerala Vastu",
  },
  {
    target: 365,
    label: "Days a Year",
    sublabel: "Continuous Agamic poojas",
  },
];

const JOURNEY_MILESTONES = [
  {
    phase: "1973",
    title: "The Bhajana Madam Origins",
    description:
      "A small group of devotees in C.P.W.D Quarters, K.K. Nagar came together to establish a humble Bhajana Madam for weekly prayers, Ayyappa bhajans, and Mandala season observances.",
  },
  {
    phase: "Consecration",
    title: "Devaprasannam & Kshetra Nirmanam",
    description:
      "Guided by the sacred Devaprasannam, the sanctum was expanded into a traditional Kerala-style temple featuring eight canonical structures built to strict Tantric and Vastu proportions.",
  },
  {
    phase: "Today",
    title: "A Living Tantric Sanctum in Chennai",
    description:
      "Now in its sixth decade, the Kshetram preserves Sabarimala's ritual discipline—from daily homams and Usha Pooja to annual Utsavams, cultural classes, and community Annadanam.",
  },
];

const SEVA_ACTIVITIES = [
  {
    title: "Bhajanai",
    tag: "Weekly & Festival Evenings",
    description:
      "Devotional singing sessions honoring the temple's 1973 Bhajana Madam origins.",
    icon: Music,
  },
  {
    title: "Sahasranama Japam",
    tag: "Sacred Chanting",
    description:
      "Collective chanting of the thousand sacred names of Lord Ayyappa for peace and focus.",
    icon: Flame,
  },
  {
    title: "Children's Devotional Classes",
    tag: "Youth & Heritage",
    description:
      "Sloka recitation, traditional stories, and cultural education for younger generations.",
    icon: BookOpen,
  },
  {
    title: "Social Welfare Activities",
    tag: "Community Outreach",
    description:
      "Annadanam, medical assistance, and community support initiatives.",
    icon: HeartHandshake,
  },
];

function AnimatedNumber({
  target,
  startFrom = 0,
  suffix = "",
  duration = 1400,
}: {
  target: number;
  startFrom?: number;
  suffix?: string;
  duration?: number;
}) {
  const [value, setValue] = useState(startFrom);
  const [hasStarted, setHasStarted] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasStarted) return;

    let frameId: number;
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startFrom + (target - startFrom) * eased);
      setValue(current);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [hasStarted, target, startFrom, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
      {suffix}
    </span>
  );
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <main className="w-full overflow-x-clip bg-surface text-on-surface">
      {/* =====================================================
          01. ABOUT HERO
      ===================================================== */}
      <section className="relative flex min-h-[420px] items-center bg-primary pt-28 pb-20 sm:min-h-[480px] sm:pt-32 sm:pb-24 lg:min-h-[540px]">
        <img
          src={TEMPLE_IMAGES.aboutHero || FALLBACK_TEMPLE_IMAGE}
          alt="Traditional Kerala temple architecture"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = FALLBACK_TEMPLE_IMAGE;
          }}
          className="absolute inset-0 h-full w-full object-cover object-center"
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
              Our Story &amp; Sacred Lineage
            </h1>

            <p className="font-body-lg mt-5 max-w-xl text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
              How a neighborhood Bhajana Madam founded in 1973 grew into a
              consecrated Kerala Tantric Kshetram serving generations of
              devotees.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================
          02. SCROLLING STATS BAR
      ===================================================== */}
      <section className="relative z-10 mx-auto -mt-10 w-full max-w-7xl px-4 sm:-mt-12 sm:px-8 lg:px-12">
        <div className="overflow-hidden rounded-xl border border-outline-variant/60 bg-outline-variant/40 shadow-[0_12px_36px_rgba(70,0,8,0.08)]">
          <div className="grid grid-cols-2 gap-px lg:grid-cols-4">
            {TEMPLE_STATS.map((stat) => (
              <div
                key={stat.label}
                className="bg-surface-container-lowest p-5 sm:p-6 lg:p-7"
              >
                <div className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">
                  <AnimatedNumber
                    target={stat.target}
                    startFrom={stat.startFrom}
                    suffix={stat.suffix}
                  />
                </div>
                <p className="mt-2 text-sm font-semibold text-on-surface">
                  {stat.label}
                </p>
                <p className="mt-0.5 text-xs text-on-surface-variant">
                  {stat.sublabel}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================
          03. TEMPLE JOURNEY & MILESTONES (NEW ABOUT CONTENT)
      ===================================================== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-8 sm:py-24 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: Courtyard Image */}
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-outline-variant/60 bg-surface-container">
              <SacredImage
                src={TEMPLE_IMAGES.aboutCourtyard}
                alt="Traditional Kerala temple courtyard"
                className="aspect-[4/3] w-full object-cover lg:aspect-[4/5]"
                fallbackTitle="Swamiye Saranam Ayyappa"
              />
              <div className="border-t border-outline-variant/50 bg-surface-container-lowest px-5 py-4">
                <p className="text-sm font-semibold text-primary">
                  Swamiye Saranam Ayyappa
                </p>
                <p className="mt-0.5 text-xs text-on-surface-variant">
                  C.P.W.D Quarters, K.K. Nagar, Chennai – 600078
                </p>
              </div>
            </div>
          </div>

          {/* Right: Structured Journey */}
          <div className="lg:col-span-7">
            <p className="font-label-md uppercase text-secondary">
              01 &bull; The Journey
            </p>

            <h2 className="font-headline-lg mt-3 text-primary">
              From a Bhajana Madam to a Consecrated Kerala Kshetram
            </h2>

            <div className="mt-5 h-0.5 w-14 bg-secondary-fixed-dim" />

            <div className="mt-8 divide-y divide-outline-variant/60 border-y border-outline-variant/60">
              {JOURNEY_MILESTONES.map((item) => (
                <div
                  key={item.phase}
                  className="grid grid-cols-1 gap-3 py-6 sm:grid-cols-12 sm:gap-6"
                >
                  <div className="sm:col-span-3">
                    <span className="inline-block rounded-md bg-surface-container px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-secondary">
                      {item.phase}
                    </span>
                  </div>
                  <div className="sm:col-span-9">
                    <h3 className="font-title-lg text-primary">{item.title}</h3>
                    <p className="font-body-sm mt-2 text-on-surface-variant">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => onNavigate("about-us")}
                className="inline-flex cursor-pointer items-center gap-2.5 rounded-lg bg-primary-container px-6 py-3.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary"
              >
                <span>Explore Full Temple History</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          04. DEVAPRASANNAM & ARCHITECTURE
      ===================================================== */}
      <section className="border-y border-outline-variant/50 bg-surface-container-lowest py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="max-w-2xl">
            <p className="font-label-md uppercase text-secondary">
              02 &bull; Devaprasannam &amp; Kshetra Nirmanam
            </p>
            <h2 className="font-headline-lg mt-3 text-primary">
              Eight Sacred Architectural Structures
            </h2>
            <p className="font-body-md mt-3 text-on-surface-variant">
              Constructed in accordance with Kerala Vastu Shastra and Tantric
              geometry following the sacred Devaprasannam.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
            {SACRED_STRUCTURES.map((structure) => (
              <div
                key={structure.num}
                className="rounded-xl border border-outline-variant/60 bg-surface p-5 transition-colors hover:border-secondary-fixed-dim sm:p-6"
              >
                <span className="text-xs font-semibold tabular-nums text-secondary">
                  {structure.num}
                </span>

                <h3 className="font-title-lg mt-2 text-primary">
                  {structure.name}
                </h3>

                <p className="font-body-sm mt-2 text-on-surface-variant">
                  {structure.longDesc}
                </p>
              </div>
            ))}
          </div>

          {/* Craftsmanship Credits */}
          <div className="mt-10 flex flex-col justify-between gap-6 rounded-xl bg-primary p-6 text-on-primary sm:p-8 lg:flex-row lg:items-center">
            <div>
              <p className="font-label-md uppercase text-secondary-fixed-dim">
                Master Craftsmanship
              </p>
              <h3 className="font-headline-md mt-2 text-white">
                Architects of the Sacred Edifice
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-white/10 bg-white/5 px-5 py-4">
                <p className="text-xs font-medium uppercase tracking-wider text-secondary-fixed-dim">
                  Architectural Expert
                </p>
                <p className="mt-1 text-base font-semibold text-white">
                  Sri. Unnikrishnan Namboothiri
                </p>
              </div>

              <div className="rounded-lg border border-white/10 bg-white/5 px-5 py-4">
                <p className="text-xs font-medium uppercase tracking-wider text-secondary-fixed-dim">
                  Temple Constructor
                </p>
                <p className="mt-1 text-base font-semibold text-white">
                  Sri. Shajikumar
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          05. COMMUNITY SEVA & ACTIVITIES
      ===================================================== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-8 sm:py-24 lg:px-12">
        <div className="max-w-2xl">
          <p className="font-label-md uppercase text-secondary">
            03 &bull; Devotional Values &amp; Seva
          </p>
          <h2 className="font-headline-lg mt-3 text-primary">
            Community Seva &amp; Activities
          </h2>
          <p className="font-body-md mt-3 text-on-surface-variant">
            Alongside daily rituals, the Kshetram sustains devotional music,
            youth education, and social welfare initiatives.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
          {SEVA_ACTIVITIES.map((activity) => {
            const Icon = activity.icon;
            return (
              <div
                key={activity.title}
                className="flex flex-col justify-between rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-6 transition-colors hover:border-secondary-fixed-dim"
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container text-primary-container">
                    <Icon size={20} strokeWidth={1.8} />
                  </div>

                  <h3 className="font-title-lg mt-5 text-primary">
                    {activity.title}
                  </h3>

                  <p className="font-body-sm mt-2 text-on-surface-variant">
                    {activity.description}
                  </p>
                </div>

                <span className="mt-6 border-t border-outline-variant/50 pt-4 text-xs font-semibold uppercase tracking-wider text-secondary">
                  {activity.tag}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
