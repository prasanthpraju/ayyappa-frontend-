import { useEffect, useState } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Landmark,
  X,
  ZoomIn,
} from "lucide-react";

import { SACRED_STRUCTURES } from "../data/templeData";

interface AboutPageProps {
  onNavigate: (
    page:
      | "home"
      | "about-us"
      | "temple-timings"
      | "online-booking"
      | "gallery"
      | "donations"
      | "contact-us"
      | "administration"
  ) => void;
}

const HERO_COVER_IMAGE = "/assets/cover1.jpg";

const KEY_STATS = [
  { value: "1973", label: "Founded as Bhajana Madam" },
  { value: "1991", label: "Ayyappa Prathishta" },
  { value: "2016", label: "Maha Kumbhabhishekam" },
  { value: "2026", label: "Dwajasthambam Prathishta" },
];

// Separate chronological milestones (not linked to any photo)
const TEMPLE_MILESTONES = [
  {
    year: "2 September 1973",
    title: "The Beginning — Bhajana Madam",
    paragraphs: [
      "The history of Sri Ayyappa Kshetram began on 2 September 1973. Through the efforts of Sri Gopalan Kutty Guruswamy, Sri Kuttan Guruswamy and other spiritual elders, a Bhajana Madam dedicated to Lord Sri Ayyappa was established within the C.P.W.D. Quarters.",
      "What began as a humble place for prayer and bhajans gradually grew through the faith, support and dedication of devotees.",
    ],
  },
  {
    year: "Spiritual Guidance",
    title: "The Divine Guidance of Kanchi Maha Periyava",
    paragraphs: [
      "Devotees who visited Kanchi Maha Periyava explained that a Bhajana Madam had been established in the neighbourhood and that regular bhajans were being conducted there.",
      "Recognising the spiritual significance of the place, Kanchi Maha Periyava blessed the devotees with the guidance that a temple for Lord Sri Ayyappa should be established at the very same location. This divine guidance became an important inspiration for the Bhajana Madam to grow into a temple.",
    ],
  },
  {
    year: "1991 — Vaikasi, Uthiram",
    title: "Consecration of Lord Sri Ayyappa",
    paragraphs: [
      "Following the guidance of Kanchi Maha Periyava and with the wholehearted support of devotees, the Panchaloha idol of Lord Sri Ayyappa was consecrated during the Uthiram star in the Tamil month of Vaikasi in 1991.",
      "The Prathishta was performed by the temple Thanthri, Brahmasri Keezhakkupatt Vasudevan Namboothirippad. With this sacred consecration, the humble Bhajana Madam took shape as a temple dedicated to Lord Sri Ayyappa.",
    ],
  },
  {
    year: "Temple Design & Blessings",
    title: "A Traditional Kerala Temple Design",
    paragraphs: [
      "The architectural design of the temple was prepared by the renowned Kerala temple architect, Kanippayur Krishnan Namboothirippad.",
      "Guruswamy took the design to the Kanchi Math and presented it to the revered elders, seeking their blessings. Kunkumarchana was also performed there. With their blessings, the design became the foundation for the temple construction.",
    ],
  },
  {
    year: "2014",
    title: "Devaprasannam and the Temple Development Plan",
    paragraphs: [
      "An important Devaprasannam was conducted in 2014 by Sri Mohandas Panicker in the presence of the temple Thanthri and devotees. The Devaprasannam indicated the need for the consecration of the subsidiary deities alongside the existing Sri Ayyappa Sreekovil, and guided the next phase of temple development.",
      "The development plan included the Ganapathi and Bhagavathi Sreekovils, Thidappalli, Valiyambalam, Chuttambalam, Namaskara Mandapam, Balikkalpura and the Ayyappa Sreekovil.",
      "The architectural plans and drawings were prepared by Sri Unnikrishnan Namboothiri of Pazhangapparambu, Thrissur, a specialist in traditional temple architecture. The construction work was led and completed by Sri Shajikumar, a renowned temple construction specialist from Malappuram, Kerala.",
    ],
  },
  {
    year: "Traditional Craftsmanship",
    title: "A Temple Built in Granite",
    paragraphs: [
      "A distinctive feature of the Kshetram is its granite construction. Rather than relying on ordinary brick construction, the temple was built with durable granite, following traditional Kerala temple architectural principles.",
      "Each part of the structure was created to reflect the spiritual traditions, strength and artistic character of Kerala temple architecture.",
    ],
  },
  {
    year: "10 July 2016",
    title: "Maha Kumbhabhishekam",
    paragraphs: [
      "A major milestone in the temple's journey was the Maha Kumbhabhishekam, which was performed on 10 July 2016.",
      "Further renovation and construction works connected with the Nalambalam and Chuttambalam were completed on 9 November 2019, adding to the architectural beauty and spiritual significance of the Kshetram.",
    ],
  },
  {
    year: "22 January 2026",
    title: "Dwajasthambam Prathishta",
    paragraphs: [
      "The consecration of the sacred Dwajasthambam fulfilled a long-cherished wish of the devotees and became another golden milestone in the temple's history.",
      "The design was prepared by Sri Unnikrishnan Namboothiri of Pazhangapparambu, Thrissur. The construction work was carried out by Sri Gopinathan and Sri Shaji. The sacred Dwajasthambam Prathishta was performed on 22 January 2026 by the Thanthri, Brahmasri Keezhakkupatt Vasudevan Namboothirippad.",
    ],
  },
];

// Separate archival photos — zero year labels, zero captions
const PORTRAIT_PHOTOS = [
  {
    src: "/assets/history/history1.JPG",
    alt: "Historical photograph from Sri Ayyappa Kshetram",
  },
  {
    src: "/assets/history/history3.JPG",
    alt: "Historical photograph from Sri Ayyappa Kshetram",
  },
  {
    src: "/assets/history/history5.JPG",
    alt: "Historical photograph from Sri Ayyappa Kshetram",
  },
];

const LANDSCAPE_PHOTOS = [
  {
    src: "/assets/history/history2.JPG",
    alt: "Historical photograph from Sri Ayyappa Kshetram",
  },
  {
    src: "/assets/history/history4.JPG",
    alt: "Historical photograph from Sri Ayyappa Kshetram",
  },
];

const ALL_PHOTOS = [...PORTRAIT_PHOTOS, ...LANDSCAPE_PHOTOS];

export function AboutPage(_props: AboutPageProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<number | null>(null);

  const openPhoto = (src: string) => {
    const idx = ALL_PHOTOS.findIndex((p) => p.src === src);
    if (idx !== -1) setSelectedPhoto(idx);
  };

  const closePreview = () => setSelectedPhoto(null);

  const showPrevious = () => {
    setSelectedPhoto((current) =>
      current === null
        ? null
        : (current - 1 + ALL_PHOTOS.length) % ALL_PHOTOS.length
    );
  };

  const showNext = () => {
    setSelectedPhoto((current) =>
      current === null ? null : (current + 1) % ALL_PHOTOS.length
    );
  };

  useEffect(() => {
    if (selectedPhoto === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedPhoto(null);
      if (event.key === "ArrowLeft") {
        setSelectedPhoto((current) =>
          current === null
            ? null
            : (current - 1 + ALL_PHOTOS.length) % ALL_PHOTOS.length
        );
      }
      if (event.key === "ArrowRight") {
        setSelectedPhoto((current) =>
          current === null ? null : (current + 1) % ALL_PHOTOS.length
        );
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedPhoto]);

  return (
    <main className="w-full overflow-x-clip bg-[#FBF9F4] text-[#342A25]">
      {/* COMPACT FULL-BLEED HERO (Fixed navbar offset + mobile responsive) */}
      <section className="relative isolate flex min-h-[300px] items-center overflow-hidden bg-[#240B0A] pb-20 pt-28 sm:min-h-[340px] sm:pb-24 sm:pt-32 lg:min-h-[380px] lg:pt-36">
        <img
          src={HERO_COVER_IMAGE}
          alt="Sri Ayyappa Kshetram illuminated sanctum and Dwajasthambam"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_58%]"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#1E0807]/90 via-[#2D0D0B]/70 to-[#1E0807]/35" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-20 bg-gradient-to-t from-[#1E0807]/60 to-transparent" />

        <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-12">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-bold leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-5xl">
              The History of
              <span className="mt-1 block text-[#EBC87D]">
                Sri Ayyappa Kshetram
              </span>
            </h1>

            <p className="mt-3.5 max-w-xl text-sm leading-6 text-white/85 sm:text-base sm:leading-7">
              From a humble Bhajana Madam to a traditional Kerala-style Ayyappa
              temple — shaped by spiritual guidance, granite craftsmanship and
              generations of devotion.
            </p>
          </div>
        </div>
      </section>

      {/* STATS BAR */}
      <section className="relative z-10 mx-auto -mt-10 w-full max-w-7xl px-4 sm:-mt-12 sm:px-6 lg:px-12">
        <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-[#E9DFC9] bg-white shadow-[0_12px_32px_rgba(64,30,17,0.08)] lg:grid-cols-4">
          {KEY_STATS.map((stat, index) => (
            <div
              key={stat.value}
              className={`flex flex-col justify-center p-4 sm:p-5 lg:p-6 ${
                index % 2 === 1 ? "border-l border-[#E9DFC9]" : ""
              } ${index >= 2 ? "border-t border-[#E9DFC9] lg:border-t-0" : ""} ${
                index === 2 ? "lg:border-l lg:border-[#E9DFC9]" : ""
              }`}
            >
              <p className="text-xl font-bold tracking-tight text-[#681018] sm:text-2xl lg:text-3xl">
                {stat.value}
              </p>
              <p className="mt-0.5 text-xs font-medium leading-4 text-[#75685C] sm:mt-1 sm:text-sm sm:leading-5">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* COMPACT HISTORICAL PHOTOGRAPHS */}
      <section id="photographs" className="scroll-mt-24 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="text-2xl font-bold leading-tight text-[#4A0D12] sm:text-3xl">
              Glimpses of Our Heritage
            </h2>
            <div className="mx-auto mt-3 flex items-center justify-center gap-2">
              <span className="h-px w-10 bg-[#C49A48]" />
              <span className="h-2 w-2 rotate-45 bg-[#C49A48]" />
              <span className="h-px w-10 bg-[#C49A48]" />
            </div>
          </div>

          <div className="mt-8 space-y-3 sm:mt-10 sm:space-y-4">
            {/* Portrait Row */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              {PORTRAIT_PHOTOS.map((photo, index) => (
                <button
                  key={photo.src}
                  type="button"
                  onClick={() => openPhoto(photo.src)}
                  aria-label="View enlarged historical photograph"
                  className={`group relative block h-48 w-full cursor-zoom-in overflow-hidden rounded-xl bg-[#E8E0D2] shadow-[0_8px_20px_rgba(65,39,19,0.08)] ring-1 ring-[#E2D5BC] transition duration-300 hover:shadow-[0_14px_30px_rgba(65,39,19,0.16)] sm:h-56 lg:h-64 ${
                    index === 2 ? "col-span-2 sm:col-span-1" : ""
                  }`}
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute bottom-2.5 right-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white opacity-90 backdrop-blur-sm transition duration-300 group-hover:bg-[#681018] sm:opacity-0 sm:group-hover:opacity-100">
                    <ZoomIn size={14} />
                  </span>
                </button>
              ))}
            </div>

            {/* Landscape Row */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              {LANDSCAPE_PHOTOS.map((photo) => (
                <button
                  key={photo.src}
                  type="button"
                  onClick={() => openPhoto(photo.src)}
                  aria-label="View enlarged historical photograph"
                  className="group relative block h-44 w-full cursor-zoom-in overflow-hidden rounded-xl bg-[#E8E0D2] shadow-[0_8px_20px_rgba(65,39,19,0.08)] ring-1 ring-[#E2D5BC] transition duration-300 hover:shadow-[0_14px_30px_rgba(65,39,19,0.16)] sm:h-52 lg:h-56"
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute bottom-2.5 right-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white opacity-90 backdrop-blur-sm transition duration-300 group-hover:bg-[#681018] sm:opacity-0 sm:group-hover:opacity-100">
                    <ZoomIn size={14} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CHRONOLOGICAL MILESTONES */}
      <section
        id="history"
        className="scroll-mt-24 border-y border-[#E9DFC9] bg-white py-12 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-24">
                <div className="inline-flex items-center gap-2 text-[#A27B37]">
                  <Calendar size={15} />
                  <p className="text-xs font-bold uppercase tracking-[0.18em]">
                    The temple&apos;s journey
                  </p>
                </div>

                <h2 className="mt-2.5 text-2xl font-bold leading-tight text-[#4A0D12] sm:text-3xl">
                  Important Milestones in Our History
                </h2>

                <p className="mt-3 text-sm leading-6 text-[#75695E] sm:text-[15px] sm:leading-7">
                  Each milestone reflects the devotion, service and collective
                  efforts that shaped Sri Ayyappa Kshetram over five decades.
                </p>
              </div>
            </div>

            <div className="relative lg:col-span-8">
              <div className="absolute bottom-5 left-[15px] top-5 w-px bg-[#E8DDC9] sm:left-[18px]" />

              <div className="space-y-4 sm:space-y-5">
                {TEMPLE_MILESTONES.map((item, index) => (
                  <article
                    key={item.title}
                    className="group relative pl-10 sm:pl-12"
                  >
                    <span className="absolute left-0 top-5 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#C49A48] bg-white text-[11px] font-bold text-[#946B25] shadow-sm transition group-hover:bg-[#681018] group-hover:text-white sm:h-9 sm:w-9">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div className="rounded-xl border border-[#E9DFC9] bg-[#FBF9F4] p-4 transition duration-200 hover:border-[#C49A48] hover:shadow-md sm:rounded-2xl sm:p-6">
                      <span className="inline-flex rounded-md bg-[#F3EBD9] px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-[#946B25] sm:text-xs">
                        {item.year}
                      </span>

                      <h3 className="mt-2.5 text-base font-bold text-[#4A0D12] sm:text-lg">
                        {item.title}
                      </h3>

                      <div className="mt-2.5 space-y-2.5">
                        {item.paragraphs.map((paragraph) => (
                          <p
                            key={paragraph}
                            className="text-sm leading-6 text-[#75695E] sm:leading-7"
                          >
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SACRED ARCHITECTURE */}
      <section
        id="architecture"
        className="scroll-mt-24 mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-12 lg:py-20"
      >
        <div className="flex flex-col justify-between gap-4 sm:gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[#9E752E]">
              <Landmark size={16} />
              <p className="text-xs font-bold uppercase tracking-[0.18em]">
                Architecture &amp; heritage
              </p>
            </div>

            <h2 className="mt-2.5 text-2xl font-bold text-[#4A0D12] sm:text-3xl">
              Traditional Kerala Temple Architecture
            </h2>
          </div>

          <p className="shrink-0 text-xs font-bold uppercase tracking-[0.14em] text-[#8A7D70]">
            {SACRED_STRUCTURES.length} Sacred Structures
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {SACRED_STRUCTURES.map((structure) => (
            <article
              key={structure.num}
              className="group relative overflow-hidden rounded-xl border border-[#E9DFC9] bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#C49A48] hover:shadow-md sm:rounded-2xl"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#F5EEDC] text-xs font-bold text-[#946B25]">
                  {structure.num}
                </span>
                <span className="ml-3 h-px flex-1 bg-[#E9DFC9]" />
              </div>

              <h3 className="mt-3.5 text-base font-bold text-[#4A0D12]">
                {structure.name}
              </h3>

              <p className="mt-1.5 text-sm leading-6 text-[#6E6358]">
                {structure.longDesc}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* PHOTO LIGHTBOX */}
      {selectedPhoto !== null && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-3 backdrop-blur-sm sm:p-6"
          onClick={closePreview}
          role="dialog"
          aria-modal="true"
          aria-label="Historical photograph preview"
        >
          <button
            type="button"
            onClick={closePreview}
            aria-label="Close photo preview"
            className="absolute right-4 top-4 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20 sm:right-7 sm:top-7 sm:h-11 sm:w-11"
          >
            <X size={22} />
          </button>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              showPrevious();
            }}
            aria-label="Previous photograph"
            className="absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/40 text-white transition hover:bg-[#681018] sm:left-6 sm:h-11 sm:w-11"
          >
            <ChevronLeft size={22} />
          </button>

          <div
            className="flex max-h-[88dvh] w-full max-w-4xl flex-col items-center"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex min-h-0 w-full flex-1 items-center justify-center">
              <img
                src={ALL_PHOTOS[selectedPhoto].src}
                alt={ALL_PHOTOS[selectedPhoto].alt}
                className="max-h-[75dvh] max-w-full rounded-lg object-contain shadow-2xl"
              />
            </div>

            <p className="mt-3 text-xs font-semibold tracking-[0.2em] text-[#E8C477]">
              {selectedPhoto + 1} / {ALL_PHOTOS.length}
            </p>
          </div>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              showNext();
            }}
            aria-label="Next photograph"
            className="absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/40 text-white transition hover:bg-[#681018] sm:right-6 sm:h-11 sm:w-11"
          >
            <ChevronRight size={22} />
          </button>
        </div>
      )}
    </main>
  );
}