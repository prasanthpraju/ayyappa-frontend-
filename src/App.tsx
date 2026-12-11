
import { useCallback, useEffect, useState } from "react";

import {
  DonationRecord,
  PageRoute,
  PoojaBookingRecord,
} from "./data/templeData";

import { Header } from "./components/Header";
import { Footer } from "./components/Footer";

import { HomePage } from "./pages/HomePage";
import { AboutPage } from "./pages/AboutPage";
import { AdministrationPage } from "./pages/AdministrationPage";
import { PoojaServicesPage } from "./pages/PoojaServicesPage";
import OnlineBookingPage from "./pages/OnlineBookingPage";
import { TempleTimingsPage } from "./pages/TempleTimingsPage";
import { FestivalsEventsPage } from "./pages/FestivalsEventsPage";
import GalleryPage from "./pages/GalleryPage";
import { DonationPage } from "./pages/DonationPage";
import { ContactUsPage } from "./pages/ContactUsPage";
import BookingCartPage from "./pages/BookingCartPage";
import { MyProfilePage } from "./pages/MyProfilePage";

const CART_STORAGE_KEY = "ayyappa-booking-cart";
const CART_EXPIRY_KEY = "ayyappa-booking-cart-expiry";
const CUSTOMER_ID_KEY = "sak_customer_id";

const CART_TTL = 30 * 24 * 60 * 60 * 1000;

const VALID_ROUTES: PageRoute[] = [
  "home",
  "about-us",
  "online-booking",
  "booking-cart",
  "profile",
  "temple-timings",
  "administration",
  "services",
  "festivals",
  "gallery",
  "contact-us",
  "donations",
];

function getInitialRouteFromHash(): PageRoute {
  if (typeof window === "undefined") return "home";

  const rawHash = window.location.hash
    .replace(/^#/, "")
    .split("?")[0]
    .trim() as PageRoute;

  return VALID_ROUTES.includes(rawHash) ? rawHash : "home";
}

function readStoredList<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);

    if (!raw) return [];

    const parsed = JSON.parse(raw);

    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function saveStoredList<T>(key: string, data: T[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Handle storage errors gracefully.
  }
}

// Customer-specific cart keys.

function getCustomerCartKey(customerId: number) {
  return `${CART_STORAGE_KEY}:${customerId}`;
}

function getCustomerCartExpiryKey(customerId: number) {
  return `${CART_EXPIRY_KEY}:${customerId}`;
}

// Get the cart count for the currently authenticated customer.

function getCartCount(): number {
  try {
    const customerId = Number(
      localStorage.getItem(CUSTOMER_ID_KEY),
    );

    if (!Number.isFinite(customerId) || customerId <= 0) {
      return 0;
    }

    const cartKey = getCustomerCartKey(customerId);
    const expiryKey = getCustomerCartExpiryKey(customerId);

    const expiry = Number(localStorage.getItem(expiryKey));

    if (!expiry || Date.now() > expiry) {
      localStorage.removeItem(cartKey);
      localStorage.removeItem(expiryKey);
      return 0;
    }

    const raw = localStorage.getItem(cartKey);

    if (!raw) return 0;

    const cart = JSON.parse(raw);

    return Array.isArray(cart) ? cart.length : 0;
  } catch {
    return 0;
  }
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>(
    getInitialRouteFromHash,
  );

  const [selectedPoojaForBooking, setSelectedPoojaForBooking] =
    useState<string | null>(null);

  const [bookingBanner, setBookingBanner] = useState<string | null>(
    null,
  );

  const [cartCount, setCartCount] = useState<number>(getCartCount);

  // Existing local booking and donation storage handlers.

  const [, setBookings] = useState<PoojaBookingRecord[]>(() =>
    readStoredList<PoojaBookingRecord>("sak_bookings"),
  );

  const [, setDonations] = useState<DonationRecord[]>(() =>
    readStoredList<DonationRecord>("sak_donations"),
  );

  // Refresh customer-specific cart badge.

  const refreshCartCount = useCallback(() => {
    setCartCount(getCartCount());
  }, []);

  // Listen for cart changes and navigation changes.

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPage(getInitialRouteFromHash());

      window.scrollTo({
        top: 0,
        behavior: "auto",
      });
    };

    const handleCartUpdate = () => {
      refreshCartCount();
    };

    const handleStorageChange = (event: StorageEvent) => {
      if (
        event.key === null ||
        event.key === CUSTOMER_ID_KEY ||
        event.key?.startsWith(`${CART_STORAGE_KEY}:`) ||
        event.key?.startsWith(`${CART_EXPIRY_KEY}:`)
      ) {
        refreshCartCount();
      }
    };

    window.addEventListener("hashchange", handleHashChange);

    window.addEventListener(
      "booking-cart-updated",
      handleCartUpdate,
    );

    window.addEventListener("storage", handleStorageChange);

    refreshCartCount();

    return () => {
      window.removeEventListener("hashchange", handleHashChange);

      window.removeEventListener(
        "booking-cart-updated",
        handleCartUpdate,
      );

      window.removeEventListener("storage", handleStorageChange);
    };
  }, [refreshCartCount]);

  // Booking notification.

  useEffect(() => {
    if (!bookingBanner) return;

    const timer = window.setTimeout(() => {
      setBookingBanner(null);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [bookingBanner]);

  // Navigation.

  const navigateTo = useCallback((page: PageRoute) => {
    setCurrentPage(page);

    if (page !== "online-booking") {
      setSelectedPoojaForBooking(null);
      setBookingBanner(null);
    }

    const targetHash = `#${page}`;

    if (window.location.hash !== targetHash) {
      window.history.pushState(null, "", targetHash);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, []);

  // Header cart navigation.

  const handleOpenCart = useCallback(() => {
    navigateTo("booking-cart");
  }, [navigateTo]);

  // Open booking with a preselected pooja.

  const handleBookPooja = useCallback((poojaName: string) => {
    setSelectedPoojaForBooking(poojaName);

    setBookingBanner(
      `Pre-selected "${poojaName}" for your online booking.`,
    );

    setCurrentPage("online-booking");

    if (window.location.hash !== "#online-booking") {
      window.history.pushState(null, "", "#online-booking");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, []);

  // Existing local booking handler retained.

  const handleCompleteBooking = useCallback(
    (
      input: Omit<PoojaBookingRecord, "referenceId" | "createdAt">,
    ): PoojaBookingRecord => {
      const suffix = Math.floor(100000 + Math.random() * 900000);

      const record: PoojaBookingRecord = {
        ...input,
        referenceId: `SAK-${suffix}`,
        createdAt: new Date().toISOString(),
      };

      setBookings((previous) => {
        const next = [record, ...previous];
        saveStoredList("sak_bookings", next);
        return next;
      });

      return record;
    },
    [],
  );

  // Donation.

  const handleSubmitDonation = useCallback(
    (
      input: Omit<DonationRecord, "referenceId" | "createdAt">,
    ): DonationRecord => {
      const suffix = Math.floor(100000 + Math.random() * 900000);

      const record: DonationRecord = {
        ...input,
        referenceId: `SAK-D-${suffix}`,
        createdAt: new Date().toISOString(),
      };

      setDonations((previous) => {
        const next = [record, ...previous];
        saveStoredList("sak_donations", next);
        return next;
      });

      return record;
    },
    [],
  );

  // Render pages.

  const renderCurrentPage = () => {
    switch (currentPage) {
      case "home":
        return (
          <HomePage
            onNavigate={navigateTo}
            onBookPooja={handleBookPooja}
            onSubmitDonation={handleSubmitDonation}
          />
        );

      case "about-us":
        return <AboutPage onNavigate={navigateTo} />;

      case "administration":
        return <AdministrationPage onNavigate={navigateTo} />;

      case "services":
        return (
          <PoojaServicesPage
            onNavigate={navigateTo}
            onBookPooja={handleBookPooja}
          />
        );

      case "online-booking":
        return (
          <OnlineBookingPage
            initialPoojaName={selectedPoojaForBooking}
            onCompleteBooking={handleCompleteBooking}
          />
        );

      case "booking-cart":
        return <BookingCartPage />;

      case "profile":
        return <MyProfilePage />;

      case "temple-timings":
        return <TempleTimingsPage />;

      case "festivals":
        return <FestivalsEventsPage onNavigate={navigateTo} />;

      case "gallery":
        return <GalleryPage />;

      case "donations":
        return <DonationPage onSubmitDonation={handleSubmitDonation} />;

      case "contact-us":
        return <ContactUsPage />;

      default:
        return (
          <HomePage
            onNavigate={navigateTo}
            onBookPooja={handleBookPooja}
            onSubmitDonation={handleSubmitDonation}
          />
        );
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        currentPage={currentPage}
        onNavigate={navigateTo}
        onOpenCart={handleOpenCart}
        bookingCount={cartCount}
      />

      {bookingBanner && currentPage === "online-booking" && (
        <div
          role="status"
          className="fixed right-4 top-24 z-[60] flex max-w-sm items-center gap-3 rounded-lg border border-secondary bg-secondary-container px-4 py-3 text-on-secondary-container shadow-xl"
        >
          <span className="material-symbols-outlined text-[18px]">
            auto_awesome
          </span>

          <span className="text-sm font-bold">{bookingBanner}</span>

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setBookingBanner(null)}
            className="ml-auto"
          >
            <span className="material-symbols-outlined text-[16px]">
              close
            </span>
          </button>
        </div>
      )}

      <main className="w-full flex-1 bg-surface">
        {renderCurrentPage()}
      </main>

      <Footer onNavigate={navigateTo} />
    </div>
  );
}
