import { useEffect } from 'react';
import {
  DonationRecord,
  PageRoute,
  PoojaBookingRecord,
  TEMPLE_IMAGES,
} from '../data/templeData';
import { SacredImage } from './SacredImage';

interface DevoteePortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (page: PageRoute) => void;
  bookings: PoojaBookingRecord[];
  donations: DonationRecord[];
}

export function DevoteePortalModal({
  isOpen,
  onClose,
  onNavigate,
  bookings,
  donations,
}: DevoteePortalModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const goTo = (page: PageRoute) => {
    onClose();
    onNavigate(page);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-space-md bg-on-background/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="devotee-portal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl bg-primary text-on-primary rounded-xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <button
          aria-label="Close Welcome & Devotee Portal Modal"
          className="absolute top-space-md right-space-md z-20 w-10 h-10 rounded-full bg-primary-container text-secondary-fixed hover:bg-secondary-container hover:text-on-secondary-container flex items-center justify-center transition-colors cursor-pointer"
          type="button"
          onClick={onClose}
        >
          <span className="material-symbols-outlined">close</span>
        </button>

        <div className="relative h-44 w-full shrink-0 overflow-hidden">
          <SacredImage
            src={TEMPLE_IMAGES.welcomeModal}
            alt="Lord Ayyappan sanctum illuminated by warm brass nilavilakku lamps"
            className="w-full h-full object-cover"
            fallbackTitle="Sri Ayyappa Kshetram"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/60 to-transparent" />
          <div className="absolute bottom-space-md left-space-lg right-space-lg flex items-center gap-space-sm">
            <span className="material-symbols-outlined icon-filled text-secondary-fixed text-[24px]">
              temple_hindu
            </span>
            <span className="font-label-lg uppercase text-secondary-fixed tracking-widest">
              Swamiye Saranam Ayyappa
            </span>
          </div>
        </div>

        <div className="p-space-lg sm:p-space-xl flex flex-col gap-space-lg overflow-y-auto">
          <div className="flex flex-col gap-space-xs text-center">
            <h2 className="font-headline-md text-secondary-fixed" id="devotee-portal-title">
              Sri Ayyappa Kshetram — Quick Seva
            </h2>
            <p className="font-body-md text-inverse-on-surface">
              C.P.W.D Quarters, K.K. Nagar, Chennai – 78 • Est. 1973
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
            <button
              type="button"
              onClick={() => goTo('donations')}
              className="group bg-primary-container hover:bg-secondary-container text-on-primary hover:text-on-secondary-container rounded-lg p-space-lg shadow-md transition-all duration-300 flex flex-col items-center text-center gap-space-sm cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-secondary-container/20 group-hover:bg-primary/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-secondary-fixed group-hover:text-primary text-[28px]">
                  volunteer_activism
                </span>
              </div>
              <span className="font-title-lg">Donate Now</span>
              <span className="font-body-sm opacity-90">
                Support Annadanam &amp; Temple Sevas
              </span>
            </button>

            <button
              type="button"
              onClick={() => goTo('online-booking')}
              className="group bg-primary-container hover:bg-secondary-container text-on-primary hover:text-on-secondary-container rounded-lg p-space-lg shadow-md transition-all duration-300 flex flex-col items-center text-center gap-space-sm cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-secondary-container/20 group-hover:bg-primary/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-secondary-fixed group-hover:text-primary text-[28px]">
                  auto_awesome
                </span>
              </div>
              <span className="font-title-lg">Book Pooja</span>
              <span className="font-body-sm opacity-90">
                Reserve Sacred Homams &amp; Vazhipadu
              </span>
            </button>
          </div>

          {(bookings.length > 0 || donations.length > 0) && (
            <div className="bg-primary-container/70 rounded-xl p-space-md flex flex-col gap-space-sm">
              <span className="font-label-md uppercase text-secondary-fixed">
                Your Recorded Sevas &amp; Offerings
              </span>
              <div className="flex flex-col gap-2 max-h-40 overflow-y-auto">
                {bookings.map((b) => (
                  <div
                    key={b.referenceId}
                    className="flex items-center justify-between gap-2 bg-primary/60 rounded-lg px-3 py-2 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-secondary-fixed truncate">{b.poojaName}</p>
                      <p className="text-xs text-inverse-on-surface tabular-nums">
                        {b.referenceId} • {b.date || 'Date TBD'} • {b.devoteeName}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-secondary-fixed shrink-0">
                      {b.priceLabel}
                    </span>
                  </div>
                ))}
                {donations.map((d) => (
                  <div
                    key={d.referenceId}
                    className="flex items-center justify-between gap-2 bg-primary/60 rounded-lg px-3 py-2 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-secondary-fixed truncate">{d.purpose}</p>
                      <p className="text-xs text-inverse-on-surface tabular-nums">
                        {d.referenceId} • {d.devoteeName}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-secondary-fixed shrink-0 tabular-nums">
                      ₹{d.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-center">
            <button
              className="font-label-lg uppercase text-secondary-fixed hover:text-secondary-container underline underline-offset-4 transition-colors py-space-xs px-space-md cursor-pointer"
              type="button"
              onClick={onClose}
            >
              Continue to Website
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
