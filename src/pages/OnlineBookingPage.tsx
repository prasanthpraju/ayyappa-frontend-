import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Flower2,
  Info,
  Loader2,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

import { TEMPLE_IMAGES } from "../data/templeData";
import {
  getDeities,
  getNakshatras,
  getOfferings,
  type Deity,
  type Nakshatra,
  type Offering,
} from "../services/templeService";

import {
  getAvailability,
  getCalendarAvailability,
  type AvailabilitySlot,
  type CalendarAvailabilityDay,
} from "../services/bookingApi";

const CART_STORAGE_KEY = "ayyappa-booking-cart";
const CART_EXPIRY_KEY = "ayyappa-booking-cart-expiry";
const CUSTOMER_ID_KEY = "sak_customer_id";
const BOOKING_DRAFT_KEY = "ayyappa-booking-draft";
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:1337/api"
).replace(/\/$/, "");
const CART_TTL = 30 * 24 * 60 * 60 * 1000;

interface CartSchedule {
  scheduleId: string;
  date: string;
  startTime: string;
  endTime: string;
  quantity: number;
  available: number;
}

interface BookingCartItem {
  cartId: string;
  offeringId: string;
  offeringName: string;
  deityName: string;
  devoteeName: string;
  nakshatraId: string;
  nakshatraName: string;
  schedules: CartSchedule[];
  unitPrice: number;
  total: number;
}

interface BookingDraft {
  selectedDeityId: string;
  selectedOfferingId: string;
  offeringSearch: string;
  devoteeName: string;
  nakshatraId: string;
  selectedSchedules: CartSchedule[];
}

function readBookingDraft(): BookingDraft | null {
  try {
    const raw = localStorage.getItem(BOOKING_DRAFT_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<BookingDraft>;
    return {
      selectedDeityId:
        typeof parsed.selectedDeityId === "string"
          ? parsed.selectedDeityId
          : "",
      selectedOfferingId:
        typeof parsed.selectedOfferingId === "string"
          ? parsed.selectedOfferingId
          : "",
      offeringSearch:
        typeof parsed.offeringSearch === "string" ? parsed.offeringSearch : "",
      devoteeName:
        typeof parsed.devoteeName === "string" ? parsed.devoteeName : "",
      nakshatraId:
        typeof parsed.nakshatraId === "string" ? parsed.nakshatraId : "",
      selectedSchedules: Array.isArray(parsed.selectedSchedules)
        ? parsed.selectedSchedules
        : [],
    };
  } catch {
    return null;
  }
}

function clearBookingDraft() {
  try {
    localStorage.removeItem(BOOKING_DRAFT_KEY);
  } catch (error) {
    console.error("Unable to clear booking draft:", error);
  }
}

interface Props {
  initialPoojaName?: string | null;
  onCompleteBooking?: (...args: any[]) => any;
}

const inputClass =
  "mt-2 w-full rounded-xl border border-outline-variant bg-white px-4 py-3 text-sm font-medium text-on-surface outline-none transition placeholder:text-on-surface-variant/55 focus:border-secondary focus:ring-2 focus:ring-secondary-fixed-dim/35";

const labelClass =
  "block text-xs font-bold uppercase tracking-wider text-primary";

function localDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value: string) {
  if (!value) return "";

  const [hours, minutes] = value.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function getDescriptionText(description: unknown): string {
  if (typeof description === "string") return description;
  if (!Array.isArray(description)) return "";

  const collect = (nodes: unknown[]): string =>
    nodes
      .map((node) => {
        if (!node || typeof node !== "object") return "";

        const item = node as {
          text?: unknown;
          children?: unknown[];
        };

        return [
          typeof item.text === "string" ? item.text : "",
          Array.isArray(item.children) ? collect(item.children) : "",
        ]
          .filter(Boolean)
          .join(" ");
      })
      .filter(Boolean)
      .join(" ");

  return collect(description).replace(/\s+/g, " ").trim();
}

function getCustomerCartKey(customerId: number) {
  return `${CART_STORAGE_KEY}:${customerId}`;
}

function getCustomerCartExpiryKey(customerId: number) {
  return `${CART_EXPIRY_KEY}:${customerId}`;
}

function readCart(customerId: number): BookingCartItem[] {
  try {
    const cartKey = getCustomerCartKey(customerId);
    const expiryKey = getCustomerCartExpiryKey(customerId);
    const expiry = Number(localStorage.getItem(expiryKey));

    if (!expiry || Date.now() > expiry) {
      localStorage.removeItem(cartKey);
      localStorage.removeItem(expiryKey);
      return [];
    }

    const parsed = JSON.parse(localStorage.getItem(cartKey) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart(customerId: number, items: BookingCartItem[]) {
  localStorage.setItem(getCustomerCartKey(customerId), JSON.stringify(items));
  localStorage.setItem(
    getCustomerCartExpiryKey(customerId),
    String(Date.now() + CART_TTL),
  );
  window.dispatchEvent(new Event("booking-cart-updated"));
}

function createId() {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
}

export default function OnlineBookingPage({ initialPoojaName }: Props) {
  const [savedDraft] = useState<BookingDraft | null>(readBookingDraft);

  const [deities, setDeities] = useState<Deity[]>([]);
  const [offerings, setOfferings] = useState<Offering[]>([]);
  const [nakshatras, setNakshatras] = useState<Nakshatra[]>([]);

  const [selectedDeityId, setSelectedDeityId] = useState(
    () => savedDraft?.selectedDeityId || "",
  );
  const [selectedOfferingId, setSelectedOfferingId] = useState(
    () => savedDraft?.selectedOfferingId || "",
  );
  const [offeringSearch, setOfferingSearch] = useState(
    () => savedDraft?.offeringSearch || "",
  );

  const [loadingData, setLoadingData] = useState(true);
  const [dataError, setDataError] = useState("");

  // Devotee details
  const [devoteeName, setDevoteeName] = useState(
    () => savedDraft?.devoteeName || "",
  );
  const [nakshatraId, setNakshatraId] = useState(
    () => savedDraft?.nakshatraId || "",
  );

  // Calendar availability
  const [calendarDays, setCalendarDays] = useState<CalendarAvailabilityDay[]>(
    [],
  );
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [calendarError, setCalendarError] = useState("");

  // All saved date/time selections
  const [selectedSchedules, setSelectedSchedules] = useState<CartSchedule[]>(
    () => savedDraft?.selectedSchedules || [],
  );

  // Time popup
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeDate, setActiveDate] = useState("");
  const [modalSlots, setModalSlots] = useState<AvailabilitySlot[]>([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState("");
  const [modalSelections, setModalSelections] = useState<
    Record<string, CartSchedule>
  >({});

  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [addingToCart, setAddingToCart] = useState(false);

  const selectedOffering = offerings.find(
    (item) => item.documentId === selectedOfferingId,
  );
  const selectedDeity = deities.find(
    (item) => item.documentId === selectedDeityId,
  );
  const selectedNakshatra = nakshatras.find(
    (item) => item.documentId === nakshatraId,
  );

  const imageBaseUrl = (
    import.meta.env.VITE_STRAPI_URL || "http://localhost:1337"
  ).replace(/\/$/, "");

  const calendarDates = useMemo(
    () =>
      Array.from({ length: 30 }, (_, index) => {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() + index);
        return localDate(date);
      }),
    [],
  );

  const visibleOfferings = offerings.filter((offering) => {
    const matchesDeity =
      !selectedDeityId || offering.deity?.documentId === selectedDeityId;

    return (
      matchesDeity &&
      offering.name.toLowerCase().includes(offeringSearch.toLowerCase())
    );
  });

  const selectedDateSet = new Set(
    selectedSchedules.map((schedule) => schedule.date),
  );

  const totalAmount =
    selectedSchedules.reduce((sum, schedule) => sum + schedule.quantity, 0) *
    Number(selectedOffering?.price || 0);

  const totalDevotees = selectedSchedules.reduce(
    (sum, schedule) => sum + schedule.quantity,
    0,
  );

  const currentStep = !selectedOfferingId
    ? 1
    : selectedSchedules.length === 0
      ? 2
      : 3;

  useEffect(() => {
    const draft: BookingDraft = {
      selectedDeityId,
      selectedOfferingId,
      offeringSearch,
      devoteeName,
      nakshatraId,
      selectedSchedules,
    };

    const hasDraft = Boolean(
      draft.selectedOfferingId ||
        draft.devoteeName.trim() ||
        draft.nakshatraId ||
        draft.selectedSchedules.length ||
        draft.offeringSearch.trim(),
    );

    try {
      if (!hasDraft) {
        localStorage.removeItem(BOOKING_DRAFT_KEY);
      } else {
        localStorage.setItem(BOOKING_DRAFT_KEY, JSON.stringify(draft));
      }
    } catch (error) {
      console.error("Unable to save booking draft:", error);
    }
  }, [
    selectedDeityId,
    selectedOfferingId,
    offeringSearch,
    devoteeName,
    nakshatraId,
    selectedSchedules,
  ]);

  useEffect(() => {
    let mounted = true;

    async function loadData() {
      try {
        setLoadingData(true);
        setDataError("");

        const [deityData, offeringData, nakshatraData] = await Promise.all([
          getDeities(),
          getOfferings(),
          getNakshatras(),
        ]);

        if (!mounted) return;

        setDeities(deityData);
        setOfferings(offeringData);
        setNakshatras(nakshatraData);

        const matchingOffering = initialPoojaName
          ? offeringData.find(
              (item) =>
                item.name.toLowerCase() === initialPoojaName.toLowerCase(),
            )
          : undefined;

        if (matchingOffering) {
          setSelectedOfferingId(matchingOffering.documentId);
          setSelectedDeityId(
            matchingOffering.deity?.documentId ||
              deityData[0]?.documentId ||
              "",
          );
        } else if (!savedDraft?.selectedDeityId) {
          setSelectedDeityId(deityData[0]?.documentId || "");
        }
      } catch (error) {
        if (!mounted) return;

        setDataError(
          error instanceof Error
            ? error.message
            : "Unable to load temple information.",
        );
      } finally {
        if (mounted) setLoadingData(false);
      }
    }

    void loadData();

    return () => {
      mounted = false;
    };
  }, [initialPoojaName, savedDraft]);

  useEffect(() => {
    if (!selectedOfferingId) {
      setCalendarDays([]);
      return;
    }

    let mounted = true;

    async function loadCalendar() {
      try {
        setCalendarLoading(true);
        setCalendarError("");
        setCalendarDays([]);

        const result = await getCalendarAvailability(selectedOfferingId, 30);

        if (mounted) setCalendarDays(result);
      } catch (error) {
        if (!mounted) return;

        setCalendarError(
          error instanceof Error
            ? error.message
            : "Unable to load available dates.",
        );
      } finally {
        if (mounted) setCalendarLoading(false);
      }
    }

    void loadCalendar();

    return () => {
      mounted = false;
    };
  }, [selectedOfferingId]);

  function resetSelection() {
    setDevoteeName("");
    setNakshatraId("");
    setSelectedSchedules([]);
    setActiveDate("");
    setModalSlots([]);
    setModalSelections({});
    setIsModalOpen(false);
    setFormError("");
  }

  function selectOffering(offering: Offering) {
    resetSelection();
    setSelectedOfferingId(offering.documentId);

    if (offering.deity?.documentId) {
      setSelectedDeityId(offering.deity.documentId);
    }

    setSuccessMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function changeOffering() {
    setSelectedOfferingId("");
    resetSelection();
    setCalendarDays([]);
  }

  async function openTimePopup(date: string) {
    if (!devoteeName.trim()) {
      setFormError("Please enter the devotee name first.");
      document
        .getElementById("devotee-details")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    if (!nakshatraId || !selectedNakshatra) {
      setFormError("Please select Nakshatra before choosing dates.");
      document
        .getElementById("devotee-details")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setFormError("");
    setModalError("");
    setActiveDate(date);
    setModalSlots([]);
    setModalSelections({});

    const existing: Record<string, CartSchedule> = {};

    selectedSchedules
      .filter((schedule) => schedule.date === date)
      .forEach((schedule) => {
        existing[schedule.scheduleId] = { ...schedule };
      });

    setModalSelections(existing);
    setIsModalOpen(true);

    try {
      setModalLoading(true);

      const result = await getAvailability(selectedOfferingId, date);

      setModalSlots(
        result.slots.filter((slot) => slot.isAvailable && slot.remaining > 0),
      );
    } catch (error) {
      setModalError(
        error instanceof Error ? error.message : "Unable to load time slots.",
      );
    } finally {
      setModalLoading(false);
    }
  }

  function toggleSlot(slot: AvailabilitySlot) {
    setModalSelections((previous) => {
      const next = { ...previous };

      if (next[slot.documentId]) {
        delete next[slot.documentId];
      } else {
        next[slot.documentId] = {
          scheduleId: slot.documentId,
          date: activeDate,
          startTime: slot.startTime,
          endTime: slot.endTime,
          quantity: 1,
          available: slot.remaining,
        };
      }

      return next;
    });
  }

  function updateSlotQuantity(
    scheduleId: string,
    quantity: number,
    maximum: number,
  ) {
    if (quantity < 1) return;

    setModalSelections((previous) => ({
      ...previous,
      [scheduleId]: {
        ...previous[scheduleId],
        quantity: Math.min(quantity, maximum),
      },
    }));
  }

  function saveDateSlots() {
    const schedules = Object.values(modalSelections);

    if (schedules.length === 0) {
      setModalError("Select at least one time slot.");
      return;
    }

    const invalid = schedules.some(
      (schedule) =>
        schedule.quantity < 1 || schedule.quantity > schedule.available,
    );

    if (invalid) {
      setModalError("Please check the quantity for each selected slot.");
      return;
    }

    setSelectedSchedules((previous) => {
      const otherDates = previous.filter(
        (schedule) => schedule.date !== activeDate,
      );

      return [...otherDates, ...schedules].sort((a, b) => {
        const dateOrder = a.date.localeCompare(b.date);
        return dateOrder || a.startTime.localeCompare(b.startTime);
      });
    });

    setIsModalOpen(false);
    setModalError("");
  }

  function removeDate(date: string) {
    setSelectedSchedules((previous) =>
      previous.filter((schedule) => schedule.date !== date),
    );
  }

  async function addToCart() {
    setFormError("");
    setSuccessMessage("");

    if (!selectedOffering) {
      setFormError("Please select an offering.");
      return;
    }

    if (!devoteeName.trim()) {
      setFormError("Please enter the devotee name.");
      return;
    }

    if (!selectedNakshatra) {
      setFormError("Please select Nakshatra.");
      return;
    }

    if (selectedSchedules.length === 0) {
      setFormError("Please select at least one date and time slot.");
      return;
    }

    setAddingToCart(true);

    try {
      let response = await fetch(`${API_URL}/customers/me`, {
        method: "GET",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });

      if (response.status === 401) {
        const refreshResponse = await fetch(`${API_URL}/customers/refresh`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        });

        if (refreshResponse.ok) {
          response = await fetch(`${API_URL}/customers/me`, {
            method: "GET",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
          });
        }
      }

      if (!response.ok) {
        sessionStorage.setItem("sak_auth_return_to", "#online-booking");
        window.location.hash = "#profile";
        return;
      }

      const authResult = await response.json();
      const customerId = Number(authResult?.customer?.id);

      if (!customerId) {
        throw new Error("Unable to identify the logged-in customer.");
      }

      localStorage.setItem(CUSTOMER_ID_KEY, String(customerId));
      const cart = readCart(customerId);

      const newItem: BookingCartItem = {
        cartId: createId(),
        offeringId: selectedOffering.documentId,
        offeringName: selectedOffering.name,
        deityName:
          selectedOffering.deity?.name || selectedDeity?.name || "Sri Ayyappa",
        devoteeName: devoteeName.trim(),
        nakshatraId: selectedNakshatra.documentId,
        nakshatraName: selectedNakshatra.name,
        schedules: selectedSchedules,
        unitPrice: Number(selectedOffering.price),
        total: totalAmount,
      };

      saveCart(customerId, [...cart, newItem]);
      clearBookingDraft();

      setSuccessMessage(
        `${selectedOffering.name} added to your cart successfully.`,
      );

      setSelectedOfferingId("");
      resetSelection();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to add the offering to cart.",
      );
    } finally {
      setAddingToCart(false);
    }
  }

  const imageUrl = (offering: Offering) => {
    const url = offering.image?.url;
    if (!url) return null;
    return url.startsWith("http") ? url : `${imageBaseUrl}${url}`;
  };

  return (
    <main className="min-h-screen w-full bg-surface pb-20 text-on-surface">
      {/* =====================================================
          01. HERO BANNER WITH BACKGROUND PICTURE
      ===================================================== */}
      <section className="relative overflow-hidden border-b border-secondary-fixed-dim/25 bg-primary pt-24 pb-10 text-white sm:pt-28 sm:pb-12">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url("${TEMPLE_IMAGES.servicesHero}")`,
          }}
          aria-hidden="true"
        />

        {/* Left-only neutral scrim for crisp readability without darkening the full photo */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 via-55% to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-black/25 sm:hidden" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/45 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-secondary-fixed-dim backdrop-blur-xs">
                <span>Sri Ayyappa Kshetram</span>
                <span>&bull;</span>
                <span>K.K. Nagar</span>
              </div>

              <h1 className="font-display-lg mt-3 text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                Online Pooja Booking
              </h1>

              <p className="font-body-md mt-2 max-w-xl text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
                Reserve sacred vazhipadu offerings, enter devotee sankalpam
                details, and pick available dates and time slots.
              </p>
            </div>

            {/* 3-Step Pill Bar */}
            <ol className="flex items-center gap-2 rounded-xl border border-white/20 bg-black/50 p-2 text-xs font-semibold backdrop-blur-sm">
              {[
                { step: 1, label: "Select Pooja" },
                { step: 2, label: "Devotee & Dates" },
                { step: 3, label: "Add to Cart" },
              ].map((item, idx) => {
                const isDone = currentStep > item.step;
                const isCurrent = currentStep === item.step;
                return (
                  <li key={item.step} className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors ${
                        isCurrent
                          ? "bg-secondary-fixed-dim font-bold text-on-secondary-fixed shadow-xs"
                          : isDone
                            ? "bg-white/15 text-secondary-fixed-dim"
                            : "text-white/70"
                      }`}
                    >
                      {isDone ? <Check size={13} /> : <span>{item.step}.</span>}
                      <span>{item.label}</span>
                    </span>
                    {idx < 2 && <span className="h-3.5 w-px bg-white/20" />}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-8 lg:px-12">
        {/* ALERTS */}
        {(formError || successMessage || dataError) && (
          <div className="mb-6 space-y-3">
            {formError && (
              <div className="flex items-center gap-3 rounded-xl border border-red-300 bg-red-50 px-4 py-3.5 text-sm font-medium text-red-900">
                <Info size={18} className="shrink-0 text-red-600" />
                <span className="flex-1">{formError}</span>
                <button
                  type="button"
                  onClick={() => setFormError("")}
                  className="cursor-pointer rounded-md p-1 hover:bg-red-100"
                  aria-label="Dismiss error"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {successMessage && (
              <div className="flex items-center gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3.5 text-sm font-semibold text-emerald-950">
                <CheckCircle2
                  size={18}
                  className="shrink-0 text-emerald-700"
                />
                <span className="flex-1">{successMessage}</span>
                <button
                  type="button"
                  onClick={() => setSuccessMessage("")}
                  className="cursor-pointer rounded-md p-1 hover:bg-emerald-100"
                  aria-label="Dismiss message"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {dataError && (
              <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3.5 text-sm font-medium text-red-800">
                {dataError}
              </div>
            )}
          </div>
        )}

        {/* =====================================================
            STEP 1: OFFERING SELECTION CATALOG
        ===================================================== */}
        {!selectedOfferingId && (
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:gap-8">
            {/* DEITY SIDEBAR */}
            <aside className="lg:col-span-3">
              <div className="overflow-hidden rounded-2xl border border-outline-variant/70 bg-surface-container-lowest shadow-xs lg:sticky lg:top-24">
                <div className="bg-primary px-5 py-4 text-white">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-fixed-dim">
                    Sanctum Filter
                  </p>
                  <h2 className="mt-0.5 text-base font-bold">Select Deity</h2>
                </div>

                <div className="flex gap-2 overflow-x-auto p-3 lg:flex-col lg:gap-1.5 lg:overflow-visible">
                  {deities.map((deity) => {
                    const active = selectedDeityId === deity.documentId;
                    return (
                      <button
                        key={deity.documentId}
                        type="button"
                        onClick={() => setSelectedDeityId(deity.documentId)}
                        className={`flex shrink-0 cursor-pointer items-center justify-between rounded-xl px-4 py-3 text-left text-xs font-bold uppercase tracking-wide transition-all lg:w-full lg:text-sm ${
                          active
                            ? "bg-primary-container text-white shadow-sm"
                            : "border border-outline-variant/60 bg-surface text-on-surface hover:border-secondary-fixed-dim hover:bg-surface-container-low lg:border-transparent lg:bg-transparent"
                        }`}
                      >
                        <span className="truncate">{deity.name}</span>
                        <ArrowRight
                          size={15}
                          className={`hidden shrink-0 lg:inline ${
                            active
                              ? "text-secondary-fixed-dim"
                              : "text-on-surface-variant/50"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>

            {/* OFFERINGS SHOWCASE */}
            <div className="min-w-0 lg:col-span-9">
              {/* Active Deity & Search Header */}
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-outline-variant/70 bg-surface-container-lowest p-5 shadow-xs sm:flex-row sm:items-center">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-secondary">
                    Available Vazhipadu
                  </p>
                  <h2 className="font-headline-md mt-1 text-primary">
                    {selectedDeity?.name || "All Offerings"}
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-on-surface-variant">
                    {visibleOfferings.length} sacred offering
                    {visibleOfferings.length === 1 ? "" : "s"} ready to book
                  </p>
                </div>

                <div className="relative w-full sm:w-72">
                  <Search
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary"
                  />
                  <input
                    type="search"
                    value={offeringSearch}
                    onChange={(event) => setOfferingSearch(event.target.value)}
                    placeholder="Search pooja name..."
                    className="w-full rounded-xl border border-outline-variant bg-surface py-2.5 pl-10 pr-4 text-sm font-medium text-on-surface outline-none transition placeholder:text-on-surface-variant/60 focus:border-secondary focus:bg-white focus:ring-2 focus:ring-secondary-fixed-dim/30"
                  />
                </div>
              </div>

              {loadingData ? (
                <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-outline-variant/70 bg-surface-container-lowest py-20 text-sm text-on-surface-variant">
                  <Loader2 className="mb-3 animate-spin text-primary-container" />
                  Loading temple offerings...
                </div>
              ) : visibleOfferings.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-outline-variant bg-surface-container-lowest p-14 text-center">
                  <Flower2
                    className="mx-auto mb-3 text-secondary"
                    size={32}
                    strokeWidth={1.6}
                  />
                  <p className="font-title-lg text-primary">
                    No offerings found
                  </p>
                  <p className="mt-1 text-xs text-on-surface-variant">
                    Try another search keyword or switch deities.
                  </p>
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-2">
                  {visibleOfferings.map((offering) => (
                    <article
                      key={offering.documentId}
                      className="group flex flex-col overflow-hidden rounded-xl border border-outline-variant/80 bg-surface-container-lowest shadow-xs transition-all hover:border-secondary hover:shadow-md sm:flex-row"
                    >
                      {/* Medium Left Image */}
                      <div className="flex h-40 w-full shrink-0 items-center justify-center overflow-hidden border-b border-outline-variant/50 bg-surface-container-low sm:h-auto sm:w-40 sm:border-b-0 sm:border-r">
                        {imageUrl(offering) ? (
                          <img
                            src={imageUrl(offering)!}
                            alt={
                              offering.image?.alternativeText || offering.name
                            }
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : (
                          <Flower2
                            size={30}
                            strokeWidth={1.5}
                            className="text-secondary"
                          />
                        )}
                      </div>

                      {/* Compact Right Details */}
                      <div className="flex min-w-0 flex-1 flex-col justify-between p-4">
                        <div>
                          <span className="inline-block rounded bg-surface-container px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-secondary">
                            {offering.deity?.name ||
                              selectedDeity?.name ||
                              "Sri Ayyappa"}
                          </span>

                          <h3 className="mt-1.5 text-base font-bold leading-snug text-primary">
                            {offering.name}
                          </h3>

                          <p className="mt-1 line-clamp-2 text-xs leading-5 text-on-surface-variant">
                            {getDescriptionText(offering.description) ||
                              "Traditional temple offering conducted with Vedic and Tantric rituals."}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-3 border-t border-outline-variant/50 pt-3">
                          <p className="text-lg font-extrabold tabular-nums text-primary-container">
                            ₹{Number(offering.price).toLocaleString("en-IN")}
                          </p>

                          <button
                            type="button"
                            onClick={() => selectOffering(offering)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary-container px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-primary"
                          >
                            <span>Book Pooja</span>
                            <ArrowRight size={14} />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* =====================================================
            STEP 2 & 3: BOLD SPLIT BOOKING WORKSPACE
        ===================================================== */}
        {selectedOffering && (
          <div>
            <button
              type="button"
              onClick={changeOffering}
              className="mb-6 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-outline-variant/70 bg-surface-container-lowest px-4 py-2 text-xs font-bold uppercase tracking-wider text-primary transition-colors hover:border-secondary hover:bg-surface-container-low"
            >
              <ArrowLeft size={15} />
              <span>Change Offering</span>
            </button>

            <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12 lg:gap-8">
              {/* LEFT COLUMN: DEVOTEE DETAILS + CALENDAR */}
              <div className="space-y-7 lg:col-span-8">
                {/* 1. Devotee Details */}
                <div
                  id="devotee-details"
                  className="overflow-hidden rounded-2xl border border-outline-variant/70 bg-surface-container-lowest shadow-xs"
                >
                  <div className="flex items-center gap-3.5 border-b border-outline-variant/50 bg-surface-container-low px-6 py-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-container text-white">
                      <UserRound size={19} />
                    </div>
                    <div>
                      <h2 className="font-title-lg text-primary">
                        Step 1 &bull; Devotee Sankalpam Details
                      </h2>
                      <p className="text-xs text-on-surface-variant">
                        Enter the devotee&apos;s name and Nakshatra before
                        picking dates.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>
                        Devotee Name <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={devoteeName}
                        onChange={(event) => setDevoteeName(event.target.value)}
                        placeholder="Enter devotee full name"
                        className={inputClass}
                        maxLength={100}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Nakshatra (Birth Star){" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <select
                        value={nakshatraId}
                        onChange={(event) => setNakshatraId(event.target.value)}
                        className={inputClass}
                      >
                        <option value="">Select Nakshatra</option>
                        {nakshatras.map((item) => (
                          <option key={item.documentId} value={item.documentId}>
                            {item.name}
                          </option>
                        ))}
                      </select>

                      {nakshatras.length === 0 && !loadingData && (
                        <p className="mt-1.5 text-xs font-medium text-red-600">
                          No active Nakshatras found in Strapi.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* 2. Choose Pooja Dates */}
                <div className="overflow-hidden rounded-2xl border border-outline-variant/70 bg-surface-container-lowest shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/50 bg-surface-container-low px-6 py-4">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-container text-white">
                        <CalendarDays size={19} />
                      </div>
                      <div>
                        <h2 className="font-title-lg text-primary">
                          Step 2 &bull; Choose Pooja Dates
                        </h2>
                        <p className="text-xs text-on-surface-variant">
                          Select multiple dates and choose time slots for each.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-semibold text-on-surface-variant">
                      <span className="flex items-center gap-1.5">
                        <span className="h-3 w-3 rounded-sm border border-secondary bg-white" />
                        Available
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-3 w-3 rounded-sm bg-primary-container" />
                        Selected
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-3 w-3 rounded-sm bg-surface-dim" />
                        Full
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    {!devoteeName.trim() || !nakshatraId ? (
                      <div className="rounded-xl border border-dashed border-secondary-fixed-dim bg-surface p-8 text-center text-sm font-medium text-on-surface-variant">
                        Fill in Devotee Name and Nakshatra above to view
                        available dates.
                      </div>
                    ) : calendarLoading ? (
                      <div className="flex items-center justify-center gap-2.5 rounded-xl bg-surface p-10 text-sm font-medium text-on-surface-variant">
                        <Loader2
                          className="animate-spin text-primary-container"
                          size={19}
                        />
                        Checking 30-day slot availability...
                      </div>
                    ) : calendarError ? (
                      <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm font-medium text-red-800">
                        {calendarError}
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-6">
                        {calendarDates.map((date) => {
                          const day = calendarDays.find(
                            (item) => item.date === date,
                          );
                          const available = day?.isAvailable === true;
                          const selected = selectedDateSet.has(date);
                          const dateObject = new Date(`${date}T00:00:00`);

                          return (
                            <button
                              key={date}
                              type="button"
                              disabled={!available}
                              onClick={() => void openTimePopup(date)}
                              className={`relative flex flex-col items-center rounded-xl border p-3 text-center transition-all ${
                                selected
                                  ? "cursor-pointer border-primary-container bg-primary-container text-white shadow-md"
                                  : available
                                    ? "cursor-pointer border-outline-variant bg-white text-primary hover:-translate-y-0.5 hover:border-secondary hover:bg-surface-container-low hover:shadow-xs"
                                    : "cursor-not-allowed border-outline-variant/30 bg-surface-container/60 text-on-surface-variant/40"
                              }`}
                            >
                              {selected && (
                                <CheckCircle2
                                  size={14}
                                  className="absolute right-1.5 top-1.5 text-secondary-fixed-dim"
                                />
                              )}
                              <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">
                                {dateObject.toLocaleDateString("en-IN", {
                                  weekday: "short",
                                })}
                              </span>
                              <span className="mt-1 text-xl font-extrabold tabular-nums">
                                {dateObject.getDate()}
                              </span>
                              <span className="text-[11px] font-medium opacity-80">
                                {dateObject.toLocaleDateString("en-IN", {
                                  month: "short",
                                })}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: BOLD STICKY BOOKING SUMMARY */}
              <aside className="lg:sticky lg:top-24 lg:col-span-4">
                <div className="overflow-hidden rounded-2xl border border-outline-variant/80 bg-surface-container-lowest shadow-md">
                  <div className="bg-primary p-6 text-white">
                    <span className="inline-block rounded bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-secondary-fixed-dim">
                      {selectedOffering.deity?.name || "Sri Ayyappa"}
                    </span>
                    <h3 className="font-headline-sm mt-2 text-white">
                      {selectedOffering.name}
                    </h3>
                    <p className="mt-2 text-sm text-white/85">
                      <span className="text-xl font-extrabold tabular-nums text-secondary-fixed-dim">
                        ₹{Number(selectedOffering.price).toLocaleString("en-IN")}
                      </span>{" "}
                      per devotee
                    </p>
                  </div>

                  <div className="p-6">
                    <div className="space-y-2.5 border-b border-outline-variant/60 pb-4 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-on-surface-variant">
                          Devotee Name
                        </span>
                        <span className="font-bold text-primary">
                          {devoteeName.trim() || "—"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-on-surface-variant">
                          Nakshatra
                        </span>
                        <span className="font-bold text-primary">
                          {selectedNakshatra?.name || "—"}
                        </span>
                      </div>
                    </div>

                    <div className="py-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-secondary">
                          Selected Schedules
                        </span>
                        {totalDevotees > 0 && (
                          <span className="rounded-full bg-secondary-fixed px-2.5 py-0.5 text-[11px] font-bold text-on-secondary-fixed">
                            {totalDevotees} devotee
                            {totalDevotees === 1 ? "" : "s"}
                          </span>
                        )}
                      </div>

                      {selectedSchedules.length === 0 ? (
                        <p className="mt-3 rounded-xl border border-dashed border-outline-variant bg-surface p-4 text-center text-xs text-on-surface-variant">
                          Select a date on the calendar to choose time slots.
                        </p>
                      ) : (
                        <div className="mt-3 max-h-64 space-y-2.5 overflow-y-auto pr-1">
                          {[...selectedDateSet].sort().map((date) => {
                            const dateSchedules = selectedSchedules.filter(
                              (schedule) => schedule.date === date,
                            );

                            return (
                              <div
                                key={date}
                                className="rounded-xl border border-outline-variant/60 bg-surface p-3.5"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={() => void openTimePopup(date)}
                                    className="cursor-pointer text-left text-xs font-bold text-primary hover:underline"
                                  >
                                    {formatDate(date)}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => removeDate(date)}
                                    className="cursor-pointer rounded p-1 text-red-600 hover:bg-red-50"
                                    aria-label={`Remove ${date}`}
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>

                                <div className="mt-2 space-y-1.5">
                                  {dateSchedules.map((schedule) => (
                                    <div
                                      key={schedule.scheduleId}
                                      className="flex items-center justify-between text-xs text-on-surface-variant"
                                    >
                                      <span>
                                        {formatTime(schedule.startTime)} &times;{" "}
                                        {schedule.quantity}
                                      </span>
                                      <span className="font-bold tabular-nums text-primary">
                                        ₹
                                        {(
                                          schedule.quantity *
                                          Number(selectedOffering.price)
                                        ).toLocaleString("en-IN")}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="border-t border-outline-variant/60 pt-4">
                      <div className="flex items-baseline justify-between">
                        <span className="text-sm font-bold text-primary">
                          Total Amount
                        </span>
                        <span className="text-3xl font-extrabold tabular-nums text-primary-container">
                          ₹{totalAmount.toLocaleString("en-IN")}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={addToCart}
                        disabled={
                          addingToCart || selectedSchedules.length === 0
                        }
                        className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary-container px-6 py-4 text-sm font-bold uppercase tracking-wider text-white shadow-sm transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <ShoppingCart size={18} />
                        <span>
                          {addingToCart ? "Adding to Cart..." : "Add to Cart"}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        )}

        {/* NOTICE */}
        <div className="mt-10 flex items-start gap-3 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4 text-xs leading-5 text-on-surface-variant sm:text-sm">
          <Info size={18} className="mt-0.5 shrink-0 text-secondary" />
          <p>
            Multiple dates and time slots can be added for a single pooja.
            Adding to cart does not reserve capacity—live slot availability is
            verified again during checkout.
          </p>
        </div>
      </div>

      {/* =====================================================
          TIME SLOT MODAL
      ===================================================== */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsModalOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="time-slot-title"
            className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 bg-primary px-6 py-5 text-white">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-secondary-fixed-dim">
                  {selectedOffering?.name}
                </p>
                <h2 id="time-slot-title" className="mt-1 text-xl font-bold">
                  Select Time Slots
                </h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-white/85">
                  <CalendarDays size={14} />
                  {formatDate(activeDate)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="cursor-pointer rounded-full p-1.5 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
                aria-label="Close time slot popup"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {modalError && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-700">
                  {modalError}
                </div>
              )}

              {modalLoading ? (
                <div className="flex flex-col items-center justify-center py-12 text-sm text-on-surface-variant">
                  <Loader2
                    className="mb-3 animate-spin text-primary-container"
                    size={28}
                  />
                  Loading available time slots...
                </div>
              ) : modalSlots.length === 0 ? (
                <div className="rounded-xl border border-dashed border-outline-variant bg-surface p-10 text-center">
                  <Clock3 className="mx-auto mb-3 text-secondary" size={30} />
                  <p className="font-bold text-primary">
                    No time slots available
                  </p>
                  <p className="mt-1 text-xs text-on-surface-variant">
                    Please choose another date from the calendar.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {modalSlots.map((slot) => {
                    const selection = modalSelections[slot.documentId];
                    const selected = Boolean(selection);

                    return (
                      <div
                        key={slot.documentId}
                        className={`rounded-xl border p-4 transition-all ${
                          selected
                            ? "border-primary-container bg-surface-container-low shadow-xs"
                            : "border-outline-variant/70 bg-white hover:border-secondary"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => toggleSlot(slot)}
                            className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 text-left"
                          >
                            <span
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                                selected
                                  ? "border-primary-container bg-primary-container text-white"
                                  : "border-outline-variant bg-white"
                              }`}
                            >
                              {selected && <Check size={13} />}
                            </span>

                            <span className="min-w-0">
                              <span className="block text-sm font-bold text-primary">
                                {formatTime(slot.startTime)} –{" "}
                                {formatTime(slot.endTime)}
                              </span>
                              <span className="mt-0.5 block text-xs text-on-surface-variant">
                                {slot.remaining} slot
                                {slot.remaining === 1 ? "" : "s"} available
                              </span>
                            </span>
                          </button>

                          <span
                            className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${
                              selected
                                ? "bg-primary-container text-white"
                                : "bg-surface-container text-secondary"
                            }`}
                          >
                            {selected ? "Selected" : "Available"}
                          </span>
                        </div>

                        {selected && selection && (
                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/50 pt-3.5">
                            <div>
                              <p className="text-xs font-bold text-primary">
                                Devotees
                              </p>
                              <p className="text-[11px] text-on-surface-variant">
                                Max {slot.remaining}
                              </p>
                            </div>

                            <div className="flex items-center gap-2.5">
                              <button
                                type="button"
                                disabled={selection.quantity <= 1}
                                onClick={() =>
                                  updateSlotQuantity(
                                    slot.documentId,
                                    selection.quantity - 1,
                                    slot.remaining,
                                  )
                                }
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-outline-variant bg-white text-primary disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Minus size={14} />
                              </button>

                              <span className="min-w-6 text-center text-sm font-extrabold tabular-nums text-primary">
                                {selection.quantity}
                              </span>

                              <button
                                type="button"
                                disabled={selection.quantity >= slot.remaining}
                                onClick={() =>
                                  updateSlotQuantity(
                                    slot.documentId,
                                    selection.quantity + 1,
                                    slot.remaining,
                                  )
                                }
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-outline-variant bg-white text-primary disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Plus size={14} />
                              </button>
                            </div>

                            <p className="text-sm font-extrabold tabular-nums text-primary-container">
                              ₹
                              {(
                                selection.quantity *
                                Number(selectedOffering?.price ?? 0)
                              ).toLocaleString("en-IN")}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-outline-variant/60 bg-surface-container-low px-6 py-4">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="cursor-pointer rounded-xl border border-outline-variant bg-white px-5 py-2.5 text-sm font-bold text-primary transition-colors hover:bg-surface-container"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={saveDateSlots}
                disabled={
                  modalLoading ||
                  modalSlots.length === 0 ||
                  Object.keys(modalSelections).length === 0
                }
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary-container px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CheckCircle2 size={16} />
                <span>Save Slots</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}