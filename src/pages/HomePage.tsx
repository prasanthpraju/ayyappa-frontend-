import { useState } from "react";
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
  Phone,
  ShieldCheck,
} from "lucide-react";

interface HomePageProps {
  onNavigate: (page: PageRoute) => void;
  onBookPooja: (poojaName: string) => void;
  onSubmitDonation: (
    donation: Omit<DonationRecord, "referenceId" | "createdAt">
  ) => DonationRecord;
}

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
      "Contribute toward Annadanam, daily lamp offerings, and temple upkeep.",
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
    time: "05:30 AM – 11:00 AM",
    rituals: "Nirmalya Darshanam, Ganapathi Homam, Usha Pooja & Uchikala Pooja",
  },
  {
    session: "Evening Darshan",
    time: "05:00 PM – 08:30 PM",
    rituals: "Nada Thurakkal, Deeparadhana, Athazha Pooja & Harivarasanam",
  },
];

const FEATURED_POOJAS = [
  {
    name: "Neyyabhishekam",
    schedule: "Morning Ritual",
    description:
      "Sacred ghee abhishekam performed for Lord Ayyappa during morning worship hours.",
  },
  {
    name: "Ashtothara Archana",
    schedule: "Daily Offering",
    description:
      "Recitation of 108 sacred names of Lord Dharma Sastha with floral offerings and prasadam.",
  },
  {
    name: "Neeranjanam",
    schedule: "Saturday Special",
    description:
      "Traditional sesame oil lamp offering in a coconut shell for peace and well-being.",
  },
  {
    name: "Bhagavathy Seva",
    schedule: "Evening Ritual",
    description:
      "Auspicious evening pooja conducted after Deeparadhana for family harmony and prosperity.",
  },
];

const DEVOTEE_NOTES = [
  {
    name: "Subramanian V.",
    area: "Ashok Nagar, Chennai",
    note: "A serene and well-maintained sanctum in K.K. Nagar. Attending the evening Deeparadhana and Harivarasanam here is always a peaceful experience.",
  },
  {
    name: "Lakshmi Narayanan",
    area: "Virugambakkam, Chennai",
    note: "Booking our family's monthly poojas online is simple and reliable. The priests conduct every ritual with complete devotion and adherence to tradition.",
  },
  {
    name: "Rajeshwari Menon",
    area: "Vadapalani, Chennai",
    note: "We visit every Saturday and throughout the Mandala season. The temple premises are immaculate and the volunteers assist devotees with genuine warmth.",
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
      "The temple is open daily in the morning (05:30 AM – 11:00 AM) and evening (05:00 PM – 08:30 PM), concluding with Athazha Pooja and Harivarasanam. Visit the Temple Timings page for festival day updates.",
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
      "Visit the Donations & Seva page to support daily Annadanam, oil lamp offerings, or general temple maintenance. Every contribution receives an official receipt reference.",
  },
  {
    question: "How do I contact the temple office for special arrangements?",
    answer:
      "Use the Contact Us page to reach the temple administration regarding group bhajans, Mandala season arrangements, or special homam inquiries.",
  },
];

export function HomePage({ onNavigate, onBookPooja }: HomePageProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  return (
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
                Est. 1973 &bull; Swamiye Saranam Ayyappa
              </span>
            </div>

            <h1 className="font-display-lg text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
              Sri Ayyappa Kshetram
              <span className="mt-1.5 block font-semibold text-secondary-fixed-dim">
                K.K. Nagar, Chennai
              </span>
            </h1>

            <p className="font-body-lg mt-5 max-w-lg text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
              Over five decades of traditional Kerala Tantric worship in C.P.W.D
              Quarters, K.K. Nagar—welcoming devotees for daily darshan, sacred
              poojas, and community seva.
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

              <button
                type="button"
                onClick={() => onNavigate("temple-timings")}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-white/60 bg-black/45 px-7 py-3.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:border-secondary-fixed-dim hover:bg-black/65 sm:w-auto"
              >
                View Darshan Timings
              </button>
            </div>

            <div className="mt-8 grid max-w-lg grid-cols-1 gap-3 rounded-xl border border-white/15 bg-black/45 p-4 text-xs text-white backdrop-blur-sm sm:mt-10 sm:grid-cols-2 sm:gap-4 sm:text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin
                  size={16}
                  className="mt-0.5 shrink-0 text-secondary-fixed-dim"
                />
                <span>C.P.W.D Quarters, K.K. Nagar, Chennai</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock3
                  size={16}
                  className="mt-0.5 shrink-0 text-secondary-fixed-dim"
                />
                <span>Open Daily: 5:30 AM – 11:00 AM, 5:00 PM – 8:30 PM</span>
              </div>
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
              Established in 1973, Sri Ayyappa Kshetram in C.P.W.D Quarters,
              K.K. Nagar serves as a peaceful spiritual center for devotees
              across Chennai. From early morning Nirmalya Darshanam to the
              recital of Harivarasanam each night, every ritual follows
              authentic Kerala Tantric customs.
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

              <button
                type="button"
                onClick={() => onNavigate("temple-timings")}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 text-sm font-semibold text-primary-container underline-offset-4 hover:underline sm:justify-start"
              >
                View Full Schedule
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          04. POOJAS & SACRED OFFERINGS
      ===================================================== */}
      <section className="border-y border-outline-variant/50 bg-surface-container-lowest py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-label-md uppercase text-secondary">
                Poojas &amp; Homams
              </p>
              <h2 className="font-headline-lg mt-3 text-primary">
                Sacred Offerings
              </h2>
              <p className="font-body-md mt-3 text-on-surface-variant">
                Participate in daily and special temple rituals. Book offerings
                online in advance for yourself and your family.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate("online-booking")}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 self-start rounded-lg border border-outline-variant px-5 py-2.5 text-sm font-semibold text-primary-container transition-colors hover:border-secondary-fixed-dim hover:bg-surface-container-low md:self-auto"
            >
              View All Poojas
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {FEATURED_POOJAS.map((pooja) => (
              <div
                key={pooja.name}
                className="flex flex-col justify-between rounded-xl border border-outline-variant/60 bg-surface p-5 transition-all hover:border-secondary-fixed-dim hover:shadow-sm sm:p-6"
              >
                <div>
                  <span className="inline-block rounded bg-surface-container px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-secondary">
                    {pooja.schedule}
                  </span>
                  <h3 className="font-title-lg mt-4 text-primary">
                    {pooja.name}
                  </h3>
                  <p className="font-body-sm mt-2.5 text-on-surface-variant">
                    {pooja.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onBookPooja(pooja.name)}
                  className="mt-6 inline-flex cursor-pointer items-center justify-between border-t border-outline-variant/50 pt-4 text-sm font-semibold text-primary-container transition-colors hover:text-secondary"
                >
                  <span>Book This Pooja</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================
          05. VISITOR GUIDELINES & DEVOTEE VOICES
      ===================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-24 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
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

              <div className="mt-8 border-t border-outline-variant/60 pt-5">
                <button
                  type="button"
                  onClick={() => onNavigate("donations")}
                  className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-primary-container transition-colors hover:text-secondary"
                >
                  Support Temple Annadanam &amp; Seva
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="font-label-md uppercase text-secondary">
              Devotee Experiences
            </p>
            <h2 className="font-headline-lg mt-3 text-primary">
              Words from Our Community
            </h2>

            <div className="mt-8 divide-y divide-outline-variant/60 border-y border-outline-variant/60">
              {DEVOTEE_NOTES.map((item) => (
                <article key={item.name} className="py-5 first:pt-5 last:pb-5 sm:py-6">
                  <p className="text-sm leading-7 text-on-surface sm:text-[1.0625rem]">
                    &ldquo;{item.note}&rdquo;
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                    <span className="font-semibold text-primary-container">
                      {item.name}
                    </span>
                    <span className="text-outline">&bull;</span>
                    <span className="text-on-surface-variant">{item.area}</span>
                  </div>
                </article>
              ))}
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
  );
}