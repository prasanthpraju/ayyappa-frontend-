import { PageRoute, TEMPLE_IMAGES, TEMPLE_NEWS } from "../data/templeData";

interface NewsPageProps {
  onNavigate: (page: PageRoute) => void;
}

export function NewsPage({ onNavigate }: NewsPageProps) {
  return (
    <div className="flex flex-col w-full">
      {/* Hero Banner */}
      <section className="relative w-full -mt-16 pt-28 pb-20 lg:pt-36 lg:pb-24 overflow-hidden bg-primary text-on-primary">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{ backgroundImage: `url('${TEMPLE_IMAGES.festivalsHero}')` }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/80 to-primary/50" />
        <div className="relative max-w-7xl mx-auto px-margin flex flex-col items-start gap-space-md">
          <div className="inline-flex items-center gap-space-sm bg-secondary-container text-on-secondary-container px-space-md py-space-xs rounded-lg">
            <span className="material-symbols-outlined text-[18px]">
              campaign
            </span>
            <span className="font-label-md uppercase">
              Sanctuary Bulletins • Est. 1973
            </span>
          </div>
          <h1 className="font-display-lg text-on-primary max-w-3xl">
            Temple News &amp; Announcements
          </h1>
          <p className="font-body-lg text-inverse-on-surface max-w-2xl">
            Stay informed about Mandala-Makaravilakku schedules, monthly Uthram
            star worship, consecration milestones, and community Annadhanam
            initiatives at Sri Ayyappa Kshetram.
          </p>
        </div>
      </section>

      {/* Bulletins Grid */}
      <section className="max-w-7xl mx-auto w-full px-margin py-space-xl lg:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-xl">
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-md uppercase text-secondary">
              01. Latest Circulars
            </span>
            <h2 className="font-headline-lg text-primary">
              Sacred Notices for Devotees
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("festivals" as PageRoute)}
            className="inline-flex items-center gap-space-xs bg-surface-container hover:bg-secondary-container text-primary hover:text-on-secondary-container font-label-lg uppercase px-space-md py-2.5 rounded-lg transition-colors cursor-pointer self-start md:self-auto"
          >
            <span className="material-symbols-outlined text-[18px]">
              celebration
            </span>
            <span>View Annual Festival Calendar</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-space-lg">
          {TEMPLE_NEWS.map((item) => (
            <article
              key={item.id}
              className={`rounded-xl p-space-lg sm:p-space-xl shadow-sm flex flex-col justify-between gap-space-lg transition-shadow hover:shadow-md ${
                item.highlight
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container-low text-on-surface"
              }`}
            >
              <div className="flex flex-col gap-space-sm">
                <div className="flex flex-wrap items-center justify-between gap-space-sm">
                  <span
                    className={`font-label-md uppercase px-space-sm py-1 rounded ${
                      item.highlight
                        ? "bg-secondary-container text-on-secondary-container"
                        : "bg-surface-container-high text-secondary"
                    }`}
                  >
                    {item.category}
                  </span>
                  <span
                    className={`font-label-md tabular-nums ${
                      item.highlight
                        ? "text-secondary-fixed"
                        : "text-on-surface-variant"
                    }`}
                  >
                    {item.date}
                  </span>
                </div>
                <h3
                  className={`font-headline-sm ${
                    item.highlight ? "text-secondary-fixed" : "text-primary"
                  }`}
                >
                  {item.title}
                </h3>
                <p
                  className={`font-body-md ${
                    item.highlight
                      ? "text-inverse-on-surface"
                      : "text-on-surface-variant"
                  }`}
                >
                  {item.summary}
                </p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => onNavigate(item.targetRoute)}
                  className={`inline-flex items-center gap-space-xs font-label-lg uppercase px-space-md py-2.5 rounded-lg transition-colors cursor-pointer ${
                    item.highlight
                      ? "bg-secondary-container text-on-secondary-container hover:bg-secondary-fixed"
                      : "bg-primary text-on-primary hover:bg-primary-container"
                  }`}
                >
                  <span>{item.actionLabel}</span>
                  <span className="material-symbols-outlined text-[18px]">
                    arrow_forward
                  </span>
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Daily Darshan Quick Strip */}
        <div className="mt-space-xl bg-surface-container rounded-xl p-space-lg sm:p-space-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-space-lg">
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-md uppercase text-secondary">
              Daily Darshan Advisory
            </span>
            <h3 className="font-headline-sm text-primary">
              Temple Open Daily — 4:30 AM to 11:00 AM &amp; 5:00 PM to 9:00 PM
            </h3>
            <p className="font-body-md text-on-surface-variant">
              For special Vazhipadu sankalpam or Irumudi group arrivals, kindly
              contact the Temple Office ahead of your visit.
            </p>
          </div>
          <div className="flex flex-wrap gap-space-sm shrink-0">
            <button
              type="button"
              onClick={() => onNavigate("temple-timings")}
              className="bg-surface-container-lowest hover:bg-secondary-container text-primary hover:text-on-secondary-container font-label-lg uppercase px-space-md py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              Temple Timings
            </button>
            <button
              type="button"
              onClick={() => onNavigate("online-booking")}
              className="bg-primary hover:bg-primary-container text-on-primary font-label-lg uppercase px-space-md py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              Book Pooja
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
