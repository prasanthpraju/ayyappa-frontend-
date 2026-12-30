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

import OnlineBookingPage from "./pages/OnlineBookingPage";
import { TempleTimingsPage } from "./pages/TempleTimingsPage";

import GalleryPage from "./pages/GalleryPage";
import { DonationPage } from "./pages/DonationPage";
import { ContactUsPage } from "./pages/ContactUsPage";
import BookingCartPage from "./pages/BookingCartPage";
import { MyProfilePage } from "./pages/MyProfilePage";

import CommunityPage from "./community/pages/CommunityPage";
import LiveViewerPage from "./community/pages/LiveViewerPage";
 import LiveBroadcasterPage from "./community/pages/LiveBroadcasterPage";

const CART_STORAGE_KEY = "ayyappa-booking-cart";
const CART_EXPIRY_KEY = "ayyappa-booking-cart-expiry";
const CUSTOMER_ID_KEY = "sak_customer_id";

const CART_TTL = 30 * 24 * 60 * 60 * 1000;

interface PendingCartItem {
  cartId: string;
  offeringDocumentId: string;
  offeringName: string;
  availabilityType: "DAILY" | "SPECIAL";
  nakshatraDocumentId: string;
  nakshatraName: string;
  bookingDate: string;
  unitPrice: number;
}

type ToastState = {
  type: "success" | "error" | "info";
  message: string;
} | null;

type AppRoute = PageRoute | "community-live" | "community-broadcast";

const VALID_ROUTES: AppRoute[] = [
  "home",
  "about-us",
  "online-booking",
  "booking-cart",
  "profile",
  "temple-timings",
  "administration",
  "gallery",
  "contact-us",
  "donations",
  "community",
  "community-live",
  "community-broadcast",
];

function getInitialRouteFromHash(): AppRoute {
  if (typeof window === "undefined") return "home";

  const rawHash = window.location.hash
    .replace(/^#/, "")
    .split("?")[0]
    .trim();

  if (rawHash.startsWith("community/live/")) {
    return "community-live";
  }

  if (rawHash.startsWith("community/broadcast/")) {
    return "community-broadcast";
  }

  return VALID_ROUTES.includes(rawHash as AppRoute)
    ? (rawHash as AppRoute)
    : "home";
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

function getCustomerCartKey(customerId: number) {
  return `${CART_STORAGE_KEY}:${customerId}`;
}

function getCustomerCartExpiryKey(customerId: number) {
  return `${CART_EXPIRY_KEY}:${customerId}`;
}

function getCartCount(): number {
  try {
    const customerId = Number(localStorage.getItem(CUSTOMER_ID_KEY));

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
  const [currentPage, setCurrentPage] = useState<AppRoute>(
    getInitialRouteFromHash,
  );

  const [selectedPoojaForBooking, setSelectedPoojaForBooking] = useState<
    string | null
  >(null);

  const [bookingBanner, setBookingBanner] = useState<string | null>(null);

  const [cartCount, setCartCount] = useState<number>(getCartCount);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  const [, setBookings] = useState<PoojaBookingRecord[]>(() =>
    readStoredList<PoojaBookingRecord>("sak_bookings"),
  );

  const [, setDonations] = useState<DonationRecord[]>(() =>
    readStoredList<DonationRecord>("sak_donations"),
  );

  const refreshCartCount = useCallback(() => {
    setCartCount(getCartCount());
  }, []);

  const handleAuthRequired = useCallback(() => {
    setAuthModalOpen(true);
  }, []);

  const handleToastEvent = useCallback((event: Event) => {
    const detail = (event as CustomEvent<{ type?: string; message?: string }>)
      .detail;

    if (!detail?.message) return;

    const type =
      detail.type === "error"
        ? "error"
        : detail.type === "success"
          ? "success"
          : "info";

    setToast({ type, message: detail.message });
  }, []);

  const navigateAfterLoginToCart = useCallback(() => {
    setCurrentPage("booking-cart");

    if (window.location.hash !== "#booking-cart") {
      window.history.pushState(null, "", "#booking-cart");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
    refreshCartCount();
  }, [refreshCartCount]);

  const handleModalAuthenticated = useCallback(() => {
    const customerId = Number(localStorage.getItem(CUSTOMER_ID_KEY));

    if (!Number.isFinite(customerId) || customerId <= 0) {
      setToast({
        type: "error",
        message:
          "Login succeeded, but the customer session could not be identified. Please try again.",
      });
      return;
    }

    try {
      const pendingRaw = sessionStorage.getItem("sak_pending_cart_item");

      if (pendingRaw) {
        const pending = JSON.parse(pendingRaw) as PendingCartItem;

        const required =
          pending &&
          typeof pending.cartId === "string" &&
          typeof pending.offeringDocumentId === "string" &&
          typeof pending.nakshatraDocumentId === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(pending.bookingDate) &&
          Number.isFinite(Number(pending.unitPrice));

        if (!required)
          throw new Error(
            "Your pending pooja selection is invalid. Please select it again.",
          );

        const key = getCustomerCartKey(customerId);
        const expiryKey = getCustomerCartExpiryKey(customerId);
        const expiry = Number(localStorage.getItem(expiryKey));

        let existing: PendingCartItem[] = [];

        if (expiry && Date.now() <= expiry) {
          const parsed = JSON.parse(localStorage.getItem(key) || "[]");

          if (Array.isArray(parsed)) existing = parsed;
        }

        const duplicate = existing.some(
          (item) =>
            item.offeringDocumentId === pending.offeringDocumentId &&
            item.bookingDate === pending.bookingDate &&
            item.nakshatraDocumentId === pending.nakshatraDocumentId,
        );

        if (!duplicate) {
          localStorage.setItem(key, JSON.stringify([...existing, pending]));
          localStorage.setItem(expiryKey, String(Date.now() + CART_TTL));

          window.dispatchEvent(new Event("booking-cart-updated"));

          setToast({
            type: "success",
            message: `${pending.offeringName} added to your cart.`,
          });
        } else {
          setToast({
            type: "info",
            message: "This pooja is already in your cart.",
          });
        }

        sessionStorage.removeItem("sak_pending_cart_item");
        sessionStorage.removeItem("sak_auth_return_to");

        setAuthModalOpen(false);
        navigateAfterLoginToCart();
      } else {
        setAuthModalOpen(false);
        refreshCartCount();
      }
    } catch (error) {
      setToast({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to restore your selected pooja.",
      });
    }
  }, [navigateAfterLoginToCart, refreshCartCount]);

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
    window.addEventListener("booking-cart-updated", handleCartUpdate);
    window.addEventListener("sak:auth-required", handleAuthRequired);
    window.addEventListener("sak:toast", handleToastEvent);
    window.addEventListener("storage", handleStorageChange);

    refreshCartCount();

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
      window.removeEventListener("booking-cart-updated", handleCartUpdate);
      window.removeEventListener("sak:auth-required", handleAuthRequired);
      window.removeEventListener("sak:toast", handleToastEvent);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [refreshCartCount, handleAuthRequired, handleToastEvent]);

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => setToast(null), 2000);

    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!bookingBanner) return;

    const timer = window.setTimeout(() => {
      setBookingBanner(null);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [bookingBanner]);

  const navigateTo = useCallback((page: AppRoute) => {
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

  const handleOpenCart = useCallback(() => {
    navigateTo("booking-cart");
  }, [navigateTo]);

  const handleBookPooja = useCallback((poojaName: string) => {
    setSelectedPoojaForBooking(poojaName);

    setBookingBanner(`Pre-selected "${poojaName}" for your online booking.`);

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

      case "gallery":
        return <GalleryPage />;

      case "community":
        return <CommunityPage />;

      case "community-live":
        return <LiveViewerPage />;

      case "community-broadcast":
        return <LiveBroadcasterPage />;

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
        currentPage={
          currentPage === "community-live" ||
          currentPage === "community-broadcast"
            ? "community"
            : (currentPage as PageRoute)
        }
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
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      <main className="w-full flex-1 bg-surface">{renderCurrentPage()}</main>

      {authModalOpen && (
        <MyProfilePage
          modal
          onClose={() => setAuthModalOpen(false)}
          onAuthenticated={handleModalAuthenticated}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-4 top-24 z-[100] flex max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-2xl ${
            toast.type === "error"
              ? "border-red-200 bg-red-50 text-red-800"
              : toast.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-amber-200 bg-amber-50 text-amber-900"
          }`}
        >
          <span className="flex-1">{toast.message}</span>

          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="font-bold"
          >
            ×
          </button>
        </div>
      )}

      <Footer onNavigate={navigateTo} />
    </div>
  );
}