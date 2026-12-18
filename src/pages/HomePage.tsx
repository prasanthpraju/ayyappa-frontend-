import { useEffect, useState } from "react";
import {
  getSpecialPoojaAdvertisements,
  type Offering,
} from "../services/templeService";
import type { DonationRecord, PageRoute } from "../data/templeData";
import { TEMPLE_IMAGES } from "../data/templeData";

import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  Clock3,
  Heart,
  Images,
  MapPin,
  ShieldCheck,
  X,
} from "lucide-react";

interface HomePageProps {
  onNavigate: (page: PageRoute) => void;
  onBookPooja: (poojaName: string) => void;
  onSubmitDonation: (
    donation: Omit<DonationRecord, "referenceId" | "createdAt">,
  ) => DonationRecord;
}

const getMediaUrl = (url?: string | null): string => {
  if (!url) return "";

  if (/^https?:\/\//i.test(url)) return url;

  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:1337/api";
  const serverUrl = apiUrl.replace(/\/api\/?$/, "");

  return `${serverUrl}${url.startsWith("/") ? "" : "/"}${url}`;
};

const QUICK_SERVICES = [
  {
    code: "01",
    title: "Online Pooja Booking",
    description:
      "Reserve daily archanas, abhishekams, and special homams online.",
    icon: CalendarDays,
    route: "online-booking" as PageRoute,
  },
  {
    code: "02",
    title: "Temple Timings",
    description:
      "View daily darshan hours, pooja schedules, and festival timings.",
    icon: Clock3,
    route: "temple-timings" as PageRoute,
  },
  {
    code: "03",
    title: "Donations & Seva",
    description:
      "Support temple staff salaries, electricity, cooking gas, daily services, and essential maintenance.",
    icon: Heart,
    route: "donations" as PageRoute,
  },
  {
    code: "04",
    title: "Temple Gallery",
    description:
      "Explore photographs of annual festivals, Mandala season, and rituals.",
    icon: Images,
    route: "gallery" as PageRoute,
  },
];

const DAILY_TIMINGS = [
  {
    session: "Morning Darshan",
    time: "05:30 AM – 10:30 AM",
    rituals: "Nirmalya Darshanam, Ganapathi Homam, Usha Pooja & Uchikala Pooja",
  },
  {
    session: "Evening Darshan",
    time: "05:30 PM – 08:30 PM",
    rituals: "Nada Thurakkal, Deeparadhana, Athazha Pooja & Harivarasanam",
  },
];

const VISITOR_GUIDELINES = [
  "Traditional attire is recommended for darshan (dhoti, saree, salwar kameez, or modest formal wear).",
  "Please keep mobile phones on silent mode and refrain from photography inside the sanctum sanctorum.",
  "Prasadam and booking counters remain open during morning and evening darshan hours.",
  "Extended darshan hours apply during Mandala-Makaravilakku, Panguni Uthiram, and Prathishta Dinam.",
];

const FAQS = [
  {
    question: "What are the daily darshan and pooja timings?",
    answer:
      "The temple is open daily in the morning (05:30 AM – 10:30 AM) and evening (05:30 PM – 08:30 PM). Visit the Temple Timings page for festival day updates.",
  },
  {
    question: "How can I book a pooja online?",
    answer:
      "Go to the Online Pooja Booking page, select your preferred pooja, enter the devotee's name and nakshatram (birth star), choose your date, and complete the reservation.",
  },
  {
    question: "Can I book poojas for multiple dates or family members?",
    answer:
      "Yes. For eligible offerings, you can select multiple dates and include details for multiple family members within the same booking.",
  },
  {
    question: "How do I receive booking confirmation and prasadam?",
    answer:
      "A booking reference is generated immediately upon completion. Please present your reference ID at the temple counter during your visit to collect prasadam.",
  },
  {
    question: "How can I contribute toward Annadanam or temple upkeep?",
    answer:
      "Your contribution helps meet temple operating expenses, including employee and priest salaries, electricity (EB) bills, cooking gas, daily pooja and Annadanam supplies, cleaning, repairs, and general temple maintenance. Visit Donations & Seva to contribute and receive your donation reference.",
  },
  {
    question: "How do I contact the temple office for special arrangements?",
    answer:
      "Use the Contact Us page to reach the temple administration regarding group bhajans, Mandala season arrangements, or special homam inquiries.",
  },
];

export function HomePage({ onNavigate, onBookPooja }: HomePageProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [specialAdvertisements, setSpecialAdvertisements] = useState<
    Offering[]
  >([]);
  const [advertisementsLoading, setAdvertisementsLoading] = useState(true);
  const [isAdvertisementPopupOpen, setIsAdvertisementPopupOpen] =
    useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchAdvertisements = async () => {
      try {
        const data = await getSpecialPoojaAdvertisements();

        const advertisementList = Array.isArray(data) ? data : [];

        const filteredAdvertisements = advertisementList.filter((item) => {
          const matches =
            item.availabilityType === "SPECIAL" &&
            item.isActive === true &&
            item.showAdvertisement === true &&
            Boolean(item.advertisementMedia?.url);

          return matches;
        });

        console.log("FILTERED ADVERTISEMENTS:", filteredAdvertisements);

        if (isMounted) {
          setSpecialAdvertisements(filteredAdvertisements);
        }
      } catch (error) {
        console.error("Failed to fetch special pooja advertisements:", error);
        if (isMounted) setSpecialAdvertisements([]);
      } finally {
        if (isMounted) setAdvertisementsLoading(false);
      }
    };

    fetchAdvertisements();

    return () => {
      isMounted = false;
    };
  }, []);

  // Show the small advertisement popup shortly after the HomePage loads.
  useEffect(() => {
    if (advertisementsLoading || specialAdvertisements.length === 0) return;

    const popupTimer = window.setTimeout(() => {
      setIsAdvertisementPopupOpen(true);
    }, 1200);

    return () => window.clearTimeout(popupTimer);
  }, [advertisementsLoading, specialAdvertisements]);

  return (
    <>
      <main className="w-full overflow-x-clip bg-surface text-on-surface">
        {/* =====================================================
          01. HERO SECTION
      ===================================================== */}
        <section className="relative flex min-h-[580px] items-center bg-primary pt-28 pb-24 sm:min-h-[640px] sm:pt-32 sm:pb-28 lg:min-h-[720px]">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url("${TEMPLE_IMAGES.homeHero}")`,
            }}
          />

          {/* Left-only neutral scrim: keeps text crisp while leaving the sanctum clear */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 via-55% to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/30 sm:hidden" />

          <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-8 lg:px-12">
            <div className="max-w-xl lg:max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2.5 rounded-full bg-black/40 px-3.5 py-1.5 backdrop-blur-xs">
                <span className="h-px w-5 bg-secondary-fixed-dim sm:w-6" />
                <span className="font-label-md uppercase text-secondary-fixed-dim">
                  Established 1973
                </span>
              </div>

              <h1 className="font-display-lg text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                Sri Ayyappa Kshetram
                <span className="mt-2 block text-xl font-bold text-secondary-fixed-dim sm:text-2xl">
                  C.P.W.D Quarters
                </span>
              </h1>

              <p className="font-body-lg mt-5 max-w-lg text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
                A place of traditional Kerala Tantric worship at C.P.W.D
                Quarters, Kamaraj Salai, K.K. Nagar, Chennai, welcoming devotees
                for daily darshan, sacred poojas, and community seva.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate("online-booking")}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-secondary-fixed-dim px-7 py-3.5 text-sm font-semibold text-on-secondary-fixed shadow-md transition-colors hover:bg-secondary-container sm:w-auto"
                >
                  Book a Pooja
                  <ArrowRight size={17} />
                </button>

              </div>

            </div>
          </div>
        </section>

        {/* =====================================================
          02. QUICK SERVICES BAR
      ===================================================== */}
        <section className="relative z-10 mx-auto -mt-10 w-full max-w-7xl px-4 sm:-mt-12 sm:px-8 lg:px-12">
          <div className="overflow-hidden rounded-xl border border-outline-variant/60 bg-outline-variant/40 shadow-[0_12px_36px_rgba(70,0,8,0.08)]">
            <div className="grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-4">
              {QUICK_SERVICES.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => onNavigate(item.route)}
                    className="group flex cursor-pointer flex-col justify-between bg-surface-container-lowest p-5 text-left transition-colors hover:bg-surface-container-low sm:p-6 lg:p-7"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container text-primary-container transition-colors group-hover:bg-primary-container group-hover:text-on-primary">
                          <Icon size={20} strokeWidth={1.8} />
                        </div>
                        <span className="text-xs font-semibold tabular-nums text-secondary">
                          {item.code}
                        </span>
                      </div>

                      <h2 className="font-title-lg mt-4 text-primary sm:mt-5">
                        {item.title}
                      </h2>

                      <p className="font-body-sm mt-2 text-on-surface-variant">
                        {item.description}
                      </p>
                    </div>

                    <span className="font-label-md mt-5 inline-flex items-center gap-1.5 uppercase text-secondary transition-colors group-hover:text-primary-container sm:mt-6">
                      Explore
                      <ArrowUpRight
                        size={14}
                        className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* =====================================================
          03. ABOUT THE TEMPLE & DAILY TIMINGS
      ===================================================== */}
        <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-outline-variant/60 bg-surface-container">
                <img
                  src={TEMPLE_IMAGES.kumbabhishegamHome}
                  alt="Sri Ayyappa Kshetram Sanctum and Gopuram"
                  className="aspect-[4/3] w-full object-cover"
                  loading="lazy"
                />
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/50 bg-surface-container-lowest px-4 py-3.5 sm:px-5 sm:py-4">
                  <div>
                    <p className="text-sm font-semibold text-primary">
                      Tat Tvam Asi
                    </p>
                    <p className="mt-0.5 text-xs text-on-surface-variant">
                      Traditional Sabarimala Kerala Tantric worship since 1973
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md bg-surface-container px-3 py-1 text-xs font-semibold text-secondary">
                    50+ Years
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="font-label-md uppercase text-secondary">
                Temple Heritage
              </p>

              <h2 className="font-headline-lg mt-3 text-primary">
                A Sanctum Rooted in Tradition and Devotion
              </h2>

              <div className="mt-5 h-0.5 w-14 bg-secondary-fixed-dim" />

              <p className="font-body-md mt-6 text-on-surface-variant">
                Established in 1973, Sri Ayyappa Kshetram at C.P.W.D Quarters,
                Kamaraj Salai, K.K. Nagar, Chennai, serves as a peaceful
                spiritual center for devotees across the city. From early
                morning Nirmalya Darshanam to the recital of Harivarasanam each
                night, every ritual follows authentic Kerala Tantric customs.
              </p>

              <p className="font-body-md mt-4 text-on-surface-variant">
                Throughout the Mandala-Makaravilakku season, devotees gather for
                Mala Dharana, bhajans, vilakku poojas, and Annadanam, sustaining
                a living heritage of faith and community service.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-5 border-y border-outline-variant/60 py-6 sm:grid-cols-2">
                {DAILY_TIMINGS.map((slot) => (
                  <div key={slot.session} className="space-y-1">
                    <p className="font-label-md uppercase text-secondary">
                      {slot.session}
                    </p>
                    <p className="text-base font-bold text-primary">
                      {slot.time}
                    </p>
                    <p className="text-xs leading-5 text-on-surface-variant">
                      {slot.rituals}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
                <button
                  type="button"
                  onClick={() => onNavigate("about-us")}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-primary-container px-6 py-3.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary sm:w-auto"
                >
                  Read Temple History
                  <ArrowRight size={16} />
                </button>

              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
          05. VISITOR GUIDELINES & TEMPLE SUPPORT
      ===================================================== */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-24 lg:px-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <div className="h-full rounded-xl border border-outline-variant/60 bg-surface-container-low p-6 sm:p-9">
                <div className="flex items-center gap-2.5 text-primary-container">
                  <ShieldCheck size={20} strokeWidth={1.8} />
                  <span className="font-label-md uppercase text-secondary">
                    Temple Etiquette
                  </span>
                </div>

                <h2 className="font-headline-md mt-4 text-primary">
                  Guidelines for Visiting Devotees
                </h2>

                <ul className="mt-6 space-y-4">
                  {VISITOR_GUIDELINES.map((rule, idx) => (
                    <li
                      key={idx}
                      className="font-body-sm flex items-start gap-3 text-on-surface-variant"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>

              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="h-full rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-6 sm:p-9">
                <p className="font-label-md uppercase text-secondary">
                  Donations &amp; Seva
                </p>
                <h2 className="font-headline-lg mt-3 text-primary">
                  Your Donations Support Daily Temple Needs
                </h2>
                <p className="font-body-md mt-4 text-on-surface-variant">
                  Every contribution helps the temple continue its daily
                  worship, serve devotees, and maintain a clean and welcoming
                  spiritual space. Donations may be used for essential operating
                  expenses, including:
                </p>

                <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    {
                      title: "Employee & Priest Salaries",
                      description:
                        "Supporting the people who serve the temple every day.",
                    },
                    {
                      title: "Electricity (EB) Bills",
                      description:
                        "Power for the sanctum, lighting, fans, and temple facilities.",
                    },
                    {
                      title: "Cooking Gas",
                      description:
                        "Fuel for prasadam preparation and daily temple needs.",
                    },
                    {
                      title: "Temple Maintenance",
                      description:
                        "Cleaning, repairs, upkeep, and essential supplies.",
                    },
                    {
                      title: "Daily Pooja & Annadanam",
                      description:
                        "Flowers, pooja materials, groceries, and food service.",
                    },
                    {
                      title: "General Temple Expenses",
                      description:
                        "Other necessary costs involved in running the temple.",
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="rounded-lg border border-outline-variant/60 p-4"
                    >
                      <h3 className="text-sm font-semibold text-primary">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-6 text-on-surface-variant">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-7 flex flex-col gap-3 border-t border-outline-variant/60 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <p className="max-w-md text-sm leading-6 text-on-surface-variant">
                    Thank you for helping sustain the temple and its daily
                    services.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate("donations")}
                    className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary-container px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary"
                  >
                    Contribute Now
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
          06. FREQUENTLY ASKED QUESTIONS
      ===================================================== */}
        <section className="border-t border-outline-variant/50 bg-surface-container-lowest py-16 sm:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-8">
            <div className="text-center">
              <p className="font-label-md uppercase text-secondary">
                Devotee Information
              </p>
              <h2 className="font-headline-lg mt-3 text-primary">
                Frequently Asked Questions
              </h2>
              <p className="font-body-md mx-auto mt-3 max-w-xl text-on-surface-variant">
                Helpful information regarding daily darshan, online pooja
                bookings, and temple contributions.
              </p>
            </div>

            <div className="mt-10 divide-y divide-outline-variant/50 border-y border-outline-variant/50 sm:mt-12">
              {FAQS.map((faq, index) => {
                const isOpen = activeFaq === index;

                return (
                  <div key={faq.question}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setActiveFaq(isOpen ? null : index)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left transition-colors hover:text-primary-container sm:py-5"
                    >
                      <span className="flex items-baseline gap-3 sm:gap-4">
                        <span className="text-xs font-semibold tabular-nums text-secondary">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="font-title-md text-primary">
                          {faq.question}
                        </span>
                      </span>

                      <ChevronDown
                        size={18}
                        className={`shrink-0 text-secondary transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="pb-5 pl-7 pr-4 sm:pl-9 sm:pr-6">
                        <p className="font-body-sm text-on-surface-variant">
                          {faq.answer}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* =====================================================
          07. PLAN YOUR VISIT FOOTER CTA
      ===================================================== */}
      </main>

      {/* Floating Special Pooja advertisements — compact portrait/reel layout */}
      {isAdvertisementPopupOpen && specialAdvertisements.length > 0 && (
        <aside
          className="fixed bottom-3 left-3 z-[100] max-h-[78vh] w-[min(230px,calc(100vw-1.5rem))] overflow-hidden rounded-xl bg-white shadow-[0_12px_36px_rgba(0,0,0,0.24)] ring-1 ring-black/10 sm:bottom-5 sm:left-5 sm:w-[250px]"
          role="dialog"
          aria-label="Special pooja advertisements"
        >
          {/* Media starts at the very top; close button floats over the video. */}
          <button
            type="button"
            onClick={() => setIsAdvertisementPopupOpen(false)}
            aria-label="Close advertisements"
            className="absolute right-2 top-2 z-20 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white shadow-sm backdrop-blur-sm transition hover:bg-black/80"
          >
            <X size={15} />
          </button>

          <div className="max-h-[78vh] overflow-y-auto">
            <div className="flex flex-col gap-3">
              {specialAdvertisements.map((pooja) => {
                const media = pooja.advertisementMedia;
                const mediaUrl = getMediaUrl(media?.url);
                const isVideo = /\.(mp4|m4v|webm|mov|avi|mkv)(?:$|[?#])/i.test(
                  `${media?.name || ""} ${media?.url || ""}`,
                );

                return (
                  <article
                    key={pooja.documentId}
                    className="w-full overflow-hidden rounded-lg bg-white ring-1 ring-stone-200"
                  >
                    {/* Portrait reel frame: media fills the complete frame without letterboxing. */}
                    <div className="relative aspect-[9/16] max-h-[42vh] w-full overflow-hidden bg-black">
                      {isVideo ? (
                        <video
                          src={mediaUrl}
                          muted
                          autoPlay
                          loop
                          playsInline
                          preload="metadata"
                          className="absolute inset-0 block h-full w-full object-cover"
                        />
                      ) : (
                        <img
                          src={mediaUrl}
                          alt={
                            media?.alternativeText ||
                            pooja.advertisementTitle ||
                            pooja.name
                          }
                          loading="lazy"
                          className="absolute inset-0 block h-full w-full object-cover"
                        />
                      )}
                    </div>

                    <div className="px-2.5 py-2">
                      <p className="text-[10px] font-medium leading-3 text-stone-500">
                        Special Pooja
                      </p>
                      <h3 className="mt-0.5 truncate text-xs font-semibold leading-4 text-stone-900">
                        {pooja.advertisementTitle || pooja.name}
                      </h3>
                      {pooja.advertisementDescription && (
                        <p className="mt-0.5 line-clamp-2 text-[10px] leading-[14px] text-stone-600">
                          {pooja.advertisementDescription}
                        </p>
                      )}
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-stone-900">
                          ₹{Number(pooja.price).toLocaleString("en-IN")}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setIsAdvertisementPopupOpen(false);
                            onBookPooja(pooja.name);
                          }}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md bg-primary px-2.5 py-1.5 text-[10px] font-semibold text-white transition hover:opacity-90"
                        >
                          Book Now <ArrowRight size={11} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
