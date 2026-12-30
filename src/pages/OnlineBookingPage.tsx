import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Flower2,
  Loader2,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";

import {
  getOfferings,
  getNakshatras,
  type Offering,
  type Nakshatra,
} from "../services/templeService";

const API_URL = import.meta.env.VITE_API_URL.replace(/\/$/, "");

const STRAPI_URL = "https://api.sriayyappakshetram.com";

const HERO_COVER_IMAGE = "/assets/cover1.jpg";

const CART_KEY = "ayyappa-booking-cart";
const CART_EXPIRY_KEY = "ayyappa-booking-cart-expiry";
const CART_TTL = 30 * 24 * 60 * 60 * 1000;

interface BookingCartItem {
  cartId: string;
  offeringDocumentId: string;
  offeringName: string;
  availabilityType: "DAILY" | "SPECIAL";
  nakshatraDocumentId: string;
  nakshatraName: string;
  bookingDate: string;
  unitPrice: number;
}

interface Props {
  initialPoojaName?: string | null;
  onCompleteBooking?: (...args: any[]) => any;
}

const inputClass =
  "mt-2 w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-800 outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-100";

function getIndiaToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function getMinimumBookingDate(advanceBookingDays = 0): string {
  const [year, month, day] = getIndiaToday().split("-").map(Number);

  const date = new Date(
    Date.UTC(year, month - 1, day + advanceBookingDays + 1)
  );

  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0"),
  ].join("-");
}

function createId() {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
}

function formatDate(value: string) {
  if (!value) return "";

  return new Date(`${value}T00:00:00+05:30`).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatShortDate(value: string) {
  if (!value) return "";

  return new Date(`${value}T00:00:00+05:30`).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function money(value: number) {
  return Number(value).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });
}

function getCartKey(customerId: number) {
  return `${CART_KEY}:${customerId}`;
}

function getExpiryKey(customerId: number) {
  return `${CART_EXPIRY_KEY}:${customerId}`;
}

function readCart(customerId: number): BookingCartItem[] {
  try {
    const expiry = Number(localStorage.getItem(getExpiryKey(customerId)));

    if (!expiry || Date.now() > expiry) {
      localStorage.removeItem(getCartKey(customerId));
      localStorage.removeItem(getExpiryKey(customerId));
      return [];
    }

    const parsed = JSON.parse(
      localStorage.getItem(getCartKey(customerId)) || "[]"
    );

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item: any) =>
        item &&
        typeof item.cartId === "string" &&
        typeof item.offeringDocumentId === "string" &&
        typeof item.nakshatraDocumentId === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(item.bookingDate)
    );
  } catch {
    return [];
  }
}

function saveCart(customerId: number, items: BookingCartItem[]) {
  localStorage.setItem(getCartKey(customerId), JSON.stringify(items));
  localStorage.setItem(
    getExpiryKey(customerId),
    String(Date.now() + CART_TTL)
  );
  window.dispatchEvent(new Event("booking-cart-updated"));
}

async function getCustomerId(): Promise<number | null> {
  const request = () =>
    fetch(`${API_URL}/customers/me`, {
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    });

  try {
    let response = await request();

    if (response.status === 401) {
      const refresh = await fetch(`${API_URL}/customers/refresh`, {
        method: "POST",
        credentials: "include",
      });

      if (!refresh.ok) return null;
      response = await request();
    }

    if (!response.ok) return null;

    const result = await response.json();
    const id = Number(result?.customer?.id);

    return Number.isFinite(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}

function getDescription(value: unknown): string {
  if (typeof value === "string") return value;
  if (!Array.isArray(value)) return "";

  return value
    .map((node: any) => {
      if (!node || typeof node !== "object") return "";

      return `${node.text || ""} ${
        Array.isArray(node.children) ? getDescription(node.children) : ""
      }`;
    })
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function getImageUrl(offering: Offering) {
  const url = offering.image?.url;
  if (!url) return null;

  return url.startsWith("http") ? url : `${STRAPI_URL}${url}`;
}

function getSpecialDates(offering: Offering): string[] {
  if (offering.availabilityType !== "SPECIAL") return [];
  if (!Array.isArray(offering.specialDates)) return [];

  const indiaToday = getIndiaToday();

  return Array.from(
    new Set(
      offering.specialDates
        .map((date: any) => String(date ?? "").trim().slice(0, 10))
        .filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date))
        .filter((date) => date >= indiaToday)
    )
  ).sort();
}

export default function OnlineBookingPage({
  initialPoojaName,
  onCompleteBooking,
}: Props) {
  const [offerings, setOfferings] = useState<Offering[]>([]);
  const [nakshatras, setNakshatras] = useState<Nakshatra[]>([]);

  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedOffering, setSelectedOffering] = useState<Offering | null>(
    null
  );

  const [selectedNakshatra, setSelectedNakshatra] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  const [adding, setAdding] = useState(false);
  const [, setCustomerId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const savedScrollY = useRef<number>(0);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        setLoading(true);
        setDataError("");

        const [poojas, stars] = await Promise.all([
          getOfferings(),
          getNakshatras(),
        ]);

        if (!active) return;

        const available = poojas
          .filter((item) => item.isActive)
          .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

        setOfferings(available);

        setNakshatras(
          stars
            .filter((item) => item.isActive)
            .sort((a, b) => a.name.localeCompare(b.name))
        );

        if (initialPoojaName) {
          const match = available.find(
            (item) =>
              item.name.toLowerCase() === initialPoojaName.toLowerCase()
          );

          if (match) setSelectedOffering(match);
        }
      } catch (err) {
        if (active) {
          setDataError(
            err instanceof Error ? err.message : "Unable to load poojas."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [initialPoojaName]);

  useEffect(() => {
    let active = true;

    getCustomerId().then((id) => {
      if (active) setCustomerId(id);
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function handlePopState() {
      if (selectedOffering) {
        setSelectedOffering(null);
        setSelectedNakshatra("");
        setSelectedDate("");
        setError("");

        requestAnimationFrame(() => {
          window.scrollTo({ top: savedScrollY.current, behavior: "smooth" });
        });
      }
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [selectedOffering]);

  const filteredOfferings = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return offerings.filter((item) =>
      item.name.toLowerCase().includes(keyword)
    );
  }, [offerings, search]);

  const specialDates = selectedOffering
    ? getSpecialDates(selectedOffering)
    : [];

  const hasActiveSpecialDates = Boolean(
    selectedOffering &&
      selectedOffering.availabilityType === "SPECIAL" &&
      specialDates.length > 0
  );

  function chooseOffering(offering: Offering) {
    savedScrollY.current = window.scrollY;

    window.history.pushState(
      { poojaSelected: true, offeringId: offering.documentId },
      ""
    );

    setSelectedOffering(offering);
    setSelectedNakshatra("");
    setSelectedDate("");
    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeSelection() {
    setSelectedOffering(null);
    setSelectedNakshatra("");
    setSelectedDate("");
    setError("");

    if (window.history.state?.poojaSelected) {
      window.history.back();
      return;
    }

    requestAnimationFrame(() => {
      window.scrollTo({ top: savedScrollY.current, behavior: "smooth" });
    });
  }

  async function addToCart() {
    setError("");
    setSuccess("");

    if (!selectedOffering) {
      setError("Please select a pooja.");
      return;
    }

    if (!selectedNakshatra) {
      setError("Please select Nakshatra.");
      return;
    }

    if (!selectedDate) {
      setError("Please select the pooja date.");
      return;
    }

    const minimumBookingDate = getMinimumBookingDate(
      selectedOffering.advanceBookingDays ?? 0
    );

    if (selectedDate < minimumBookingDate) {
      setError(
        `${selectedOffering.name} must be booked at least ${
          selectedOffering.advanceBookingDays ?? 0
        } days in advance. Earliest available date is ${minimumBookingDate}.`
      );
      return;
    }

    const activeSpecialDates = getSpecialDates(selectedOffering);
    const isSpecialEventBooking =
      selectedOffering.availabilityType === "SPECIAL" &&
      activeSpecialDates.length > 0;

    if (isSpecialEventBooking && !activeSpecialDates.includes(selectedDate)) {
      setError("This special pooja is not available on the selected date.");
      return;
    }

    const effectiveAvailabilityType: "DAILY" | "SPECIAL" =
      isSpecialEventBooking ? "SPECIAL" : "DAILY";

    setAdding(true);

    try {
      const authenticatedId = await getCustomerId();

      if (!authenticatedId) {
        const nakshatra = nakshatras.find(
          (item) => item.documentId === selectedNakshatra
        );

        if (!nakshatra) {
          throw new Error("Selected Nakshatra is unavailable.");
        }

        const pendingItem: BookingCartItem = {
          cartId: createId(),
          offeringDocumentId: selectedOffering.documentId,
          offeringName: selectedOffering.name,
          availabilityType: effectiveAvailabilityType,
          nakshatraDocumentId: nakshatra.documentId,
          nakshatraName: nakshatra.name,
          bookingDate: selectedDate,
          unitPrice: Number(selectedOffering.price),
        };

        sessionStorage.setItem(
          "sak_pending_cart_item",
          JSON.stringify(pendingItem)
        );
        sessionStorage.setItem("sak_auth_return_to", "#booking-cart");

        window.dispatchEvent(
          new CustomEvent("sak:auth-required", {
            detail: { reason: "add-to-cart", pendingItem },
          })
        );

        return;
      }

      setCustomerId(authenticatedId);

      const nakshatra = nakshatras.find(
        (item) => item.documentId === selectedNakshatra
      );

      if (!nakshatra) {
        throw new Error("Selected Nakshatra is unavailable.");
      }

      const cart = readCart(authenticatedId);

      const duplicate = cart.some(
        (item) =>
          item.offeringDocumentId === selectedOffering.documentId &&
          item.bookingDate === selectedDate &&
          item.nakshatraDocumentId === selectedNakshatra
      );

      if (duplicate) {
        throw new Error("This exact pooja selection is already in your cart.");
      }

      const item: BookingCartItem = {
        cartId: createId(),
        offeringDocumentId: selectedOffering.documentId,
        offeringName: selectedOffering.name,
        availabilityType: effectiveAvailabilityType,
        nakshatraDocumentId: nakshatra.documentId,
        nakshatraName: nakshatra.name,
        bookingDate: selectedDate,
        unitPrice: Number(selectedOffering.price),
      };

      if (!Number.isFinite(item.unitPrice) || item.unitPrice < 0) {
        throw new Error("Invalid pooja price.");
      }

      saveCart(authenticatedId, [...cart, item]);

      setSuccess(`${selectedOffering.name} added to your cart.`);

      window.dispatchEvent(
        new CustomEvent("sak:toast", {
          detail: {
            type: "success",
            message: `${selectedOffering.name} added to your cart.`,
          },
        })
      );

      if (onCompleteBooking) {
        onCompleteBooking(item);
      } else {
        window.location.hash = "#booking-cart";
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to add pooja.";

      setError(message);

      window.dispatchEvent(
        new CustomEvent("sak:toast", {
          detail: { type: "error", message },
        })
      );
    } finally {
      setAdding(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#fbf8f1] pb-20 text-stone-800">
      <section className="relative overflow-hidden bg-[#240B0A] pt-28 pb-14 text-white sm:pt-32">
        <img
          src={HERO_COVER_IMAGE}
          alt="Sri Ayyappa Kshetram illuminated sanctum and Dwajasthambam"
          className="absolute inset-0 h-full w-full object-cover object-[center_58%]"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#1E0807]/90 via-[#2D0D0B]/65 to-[#1E0807]/30" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Online Pooja Booking
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80 sm:text-base">
            Select your pooja, choose the devotee's Nakshatra, and select your
            preferred booking date.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-3 pt-6 sm:px-8 sm:pt-8 lg:px-12">
        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span className="flex-1">{error}</span>
            <button
              onClick={() => setError("")}
              aria-label="Dismiss"
              className="cursor-pointer"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900">
            <CheckCircle2 size={18} />
            <span className="flex-1">{success}</span>
            <button
              onClick={() => setSuccess("")}
              aria-label="Dismiss"
              className="cursor-pointer"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {selectedOffering && (
          <section className="mb-9">
            <button
              type="button"
              onClick={closeSelection}
              className="mb-4 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:border-amber-700 hover:bg-amber-50 hover:text-[#58131d]"
            >
              <ArrowLeft size={15} />
              Back to Poojas
            </button>

            <div className="overflow-hidden rounded-2xl border border-[#e8dfd0] bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4 sm:px-7">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-700">
                    {hasActiveSpecialDates
                      ? "Special Event Selection"
                      : "Your Selection"}
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-[#58131d]">
                    {selectedOffering.name}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={closeSelection}
                  aria-label="Close selection"
                  className="cursor-pointer rounded-full border border-stone-200 p-2 text-stone-500 hover:bg-stone-50"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 p-5 sm:p-7 md:grid-cols-[170px_1fr]">
                <div className="h-36 overflow-hidden rounded-xl bg-[#f6f0e5] md:h-40">
                  {getImageUrl(selectedOffering) ? (
                    <img
                      src={getImageUrl(selectedOffering)!}
                      alt={selectedOffering.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Flower2 size={38} className="text-amber-700" />
                    </div>
                  )}
                </div>

                <div>
                  <p className="text-sm leading-7 text-stone-600">
                    {getDescription(selectedOffering.description) ||
                      "Traditional sacred offering at Sri Ayyappa Kshetram."}
                  </p>

                  <p className="mt-3 text-2xl font-extrabold text-[#58131d]">
                    ₹{money(Number(selectedOffering.price))}
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                        Nakshatra *
                      </label>

                      <select
                        value={selectedNakshatra}
                        onChange={(event) =>
                          setSelectedNakshatra(event.target.value)
                        }
                        className={inputClass}
                      >
                        <option value="">Select Nakshatra</option>

                        {nakshatras.map((item) => (
                          <option key={item.documentId} value={item.documentId}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                        Pooja Date *
                      </label>

                      {hasActiveSpecialDates ? (
                        <select
                          value={selectedDate}
                          onChange={(event) =>
                            setSelectedDate(event.target.value)
                          }
                          className={inputClass}
                        >
                          <option value="">Select special date</option>

                          {specialDates
                            .filter(
                              (date) =>
                                date >=
                                getMinimumBookingDate(
                                  selectedOffering.advanceBookingDays ?? 0
                                )
                            )
                            .map((date) => (
                              <option key={date} value={date}>
                                {formatDate(date)}
                              </option>
                            ))}
                        </select>
                      ) : (
                        <input
                          type="date"
                          min={getMinimumBookingDate(
                            selectedOffering.advanceBookingDays ?? 0
                          )}
                          value={selectedDate}
                          onChange={(event) =>
                            setSelectedDate(event.target.value)
                          }
                          className={inputClass}
                        />
                      )}

                      {hasActiveSpecialDates && (
                        <p className="mt-2 text-xs text-amber-800">
                          Only administrator-configured dates are available for
                          this special event.
                        </p>
                      )}
                    </div>
                  </div>

                  {selectedDate && (
                    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl bg-[#f8f4eb] px-4 py-3 text-xs text-stone-700">
                      <span className="flex items-center gap-2">
                        <CalendarDays size={15} className="text-amber-800" />
                        {formatDate(selectedDate)}
                      </span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => void addToCart()}
                    disabled={adding || !selectedNakshatra || !selectedDate}
                    className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#681522] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#4e101a] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                  >
                    {adding ? (
                      <>
                        <Loader2 size={17} className="animate-spin" />
                        Adding to Cart...
                      </>
                    ) : (
                      <>
                        <ShoppingCart size={17} />
                        Add to Booking Cart
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {!selectedOffering && (
          <section>
            <div className="mb-5 flex flex-col justify-between gap-4 sm:mb-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-amber-700">
                  Temple Offerings
                </p>

                <h2 className="mt-1.5 text-xl font-extrabold text-[#58131d] sm:mt-2 sm:text-3xl">
                  Choose Your Pooja
                </h2>

                <p className="mt-1 text-xs text-stone-500 sm:mt-2 sm:text-sm">
                  Select an offering to view its booking details.
                </p>
              </div>

              <div className="relative w-full sm:max-w-xs">
                <Search
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search pooja..."
                  className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-amber-700 focus:ring-2 focus:ring-amber-100 sm:py-3"
                />
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white py-20">
                <Loader2 size={30} className="animate-spin text-[#681522]" />

                <p className="mt-3 text-sm text-stone-600">Loading poojas...</p>
              </div>
            ) : dataError ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
                {dataError}
              </div>
            ) : filteredOfferings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-white py-16 text-center">
                <Flower2 size={38} className="mx-auto text-amber-700" />

                <h3 className="mt-3 font-bold text-[#58131d]">
                  No Poojas Found
                </h3>

                <p className="mt-1 text-sm text-stone-500">
                  Try another search keyword.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                {filteredOfferings.map((offering) => {
                  const image = getImageUrl(offering);
                  const upcomingSpecialDates = getSpecialDates(offering);

                  return (
                    <article
                      key={offering.documentId}
                      className="group flex flex-col overflow-hidden rounded-xl border border-[#e9e1d5] bg-white transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="relative h-24 overflow-hidden bg-[#f4eee3] sm:h-32">
                        {image ? (
                          <img
                            src={image}
                            alt={
                              offering.image?.alternativeText || offering.name
                            }
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <Flower2
                              size={28}
                              className="text-amber-700 sm:h-9 sm:w-9"
                            />
                          </div>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col p-2.5 sm:p-3.5 lg:p-4">
                        <h3 className="line-clamp-2 text-xs font-bold leading-snug text-[#58131d] sm:text-sm lg:text-[15px]">
                          {offering.name}
                        </h3>

                        {upcomingSpecialDates.length > 0 && (
                          <p className="mt-1.5 inline-flex w-fit items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-semibold text-amber-900 sm:text-[10px]">
                            <CalendarDays
                              size={10}
                              className="shrink-0 sm:h-3 sm:w-3"
                            />
                            <span className="truncate">
                              {formatShortDate(upcomingSpecialDates[0])}
                              {upcomingSpecialDates.length > 1
                                ? ` (+${upcomingSpecialDates.length - 1})`
                                : ""}
                            </span>
                          </p>
                        )}

                        <div className="mt-auto flex flex-col gap-2 border-t border-stone-100 pt-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2 sm:pt-3">
                          <div>
                            <p className="text-[8px] font-semibold uppercase tracking-wider text-stone-400 sm:text-[9px]">
                              Offering Amount
                            </p>

                            <p className="mt-0.5 text-sm font-extrabold text-[#58131d] sm:text-base lg:text-lg">
                              ₹{money(Number(offering.price))}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => chooseOffering(offering)}
                            className="inline-flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#681522] px-2.5 py-1.5 text-[10px] font-bold text-white transition hover:bg-[#4e101a] sm:w-auto sm:gap-1.5 sm:px-3 sm:py-2 sm:text-[11px]"
                          >
                            Select
                            <ArrowRight size={12} />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        <div className="mt-8 rounded-xl border border-[#eadfca] bg-[#f7f0e3] p-4 sm:mt-9 sm:p-5">
          <p className="text-sm font-bold text-[#58131d]">
            Booking Information
          </p>

          <p className="mt-1 text-xs leading-6 text-stone-600">
            Daily poojas can be booked for any upcoming date. Special event
            poojas are available on their configured event dates while active,
            and remain available for normal booking after the event date passes.
            Each pooja selection includes its own Nakshatra and booking date,
            and different dates can be added to the same cart.
          </p>
        </div>
      </div>
    </main>
  );
} 