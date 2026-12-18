
import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Loader2,
  X,
  Upload,
  ShoppingBag,
  ShoppingCart,
  Star,
  Trash2,
  UserRound,
} from "lucide-react";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:1337/api"
).replace(/\/$/, "");

const CART_KEY = "ayyappa-booking-cart";
const CART_EXPIRY_KEY = "ayyappa-booking-cart-expiry";
const CUSTOMER_ID_KEY = "sak_customer_id";
const PENDING_PAYMENT_KEY = "sak_pending_payment";
const CART_TTL = 30 * 24 * 60 * 60 * 1000;

interface CartItem {
  cartId: string;
  offeringDocumentId: string;
  offeringName: string;
  availabilityType: "DAILY" | "SPECIAL";
  nakshatraDocumentId: string;
  nakshatraName: string;
  bookingDate: string;
  unitPrice: number;
}

interface BookingGroup {
  key: string;
  date: string;
  items: CartItem[];
  total: number;
}

interface CreatedBooking {
  documentId: string;
  bookingNumber: string;
  date: string;
  totalAmount: number;
}

function cartKey(customerId: number) {
  return `${CART_KEY}:${customerId}`;
}

function expiryKey(customerId: number) {
  return `${CART_EXPIRY_KEY}:${customerId}`;
}

function pendingPaymentKey(customerId: number) {
  return `${PENDING_PAYMENT_KEY}:${customerId}`;
}

function readCart(customerId: number): CartItem[] {
  try {
    const expiry = Number(localStorage.getItem(expiryKey(customerId)));

    if (!expiry || Date.now() > expiry) {
      localStorage.removeItem(cartKey(customerId));
      localStorage.removeItem(expiryKey(customerId));
      return [];
    }

    const parsed = JSON.parse(
      localStorage.getItem(cartKey(customerId)) || "[]"
    );

    if (!Array.isArray(parsed)) return [];

    return parsed.filter((item: any) =>
      item &&
      typeof item.cartId === "string" &&
      typeof item.offeringDocumentId === "string" &&
      typeof item.offeringName === "string" &&
      typeof item.nakshatraDocumentId === "string" &&
      typeof item.nakshatraName === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(item.bookingDate) &&
      Number.isFinite(Number(item.unitPrice))
    );
  } catch {
    return [];
  }
}

function saveCart(customerId: number, items: CartItem[]) {
  localStorage.setItem(cartKey(customerId), JSON.stringify(items));
  localStorage.setItem(
    expiryKey(customerId),
    String(Date.now() + CART_TTL)
  );

  window.dispatchEvent(new Event("booking-cart-updated"));
}

async function verifyCustomer(): Promise<number | null> {
  const getMe = () =>
    fetch(`${API_URL}/customers/me`, {
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    });

  try {
    let response = await getMe();

    if (response.status === 401) {
      const refresh = await fetch(`${API_URL}/customers/refresh`, {
        method: "POST",
        credentials: "include",
      });

      if (!refresh.ok) return null;

      response = await getMe();
    }

    if (!response.ok) return null;

    const result = await response.json();
    const id = Number(result?.customer?.id);

    return Number.isFinite(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatShortDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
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

/**
 * One booking group represents one booking date.
 * Multiple poojas selected for the same date are submitted together.
 */
function buildBookingGroups(items: CartItem[]): BookingGroup[] {
  const map = new Map<string, BookingGroup>();

  items.forEach((item) => {
    const key = item.bookingDate;

    if (!map.has(key)) {
      map.set(key, {
        key,
        date: item.bookingDate,
        items: [],
        total: 0,
      });
    }

    const group = map.get(key)!;
    group.items.push(item);
    group.total += Number(item.unitPrice);
  });

  return Array.from(map.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );
}

async function createBooking(
  group: BookingGroup,
  devoteeName: string,
  devoteePhone: string
): Promise<CreatedBooking> {
  const response = await fetch(`${API_URL}/bookings/submit`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      bookingDate: group.date,
      devoteeName,
      devoteePhone: devoteePhone || undefined,
      items: group.items.map((item) => ({
        offeringDocumentId: item.offeringDocumentId,
        nakshatraDocumentId:
          item.nakshatraDocumentId || undefined,
      })),
    }),
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result?.error?.message ||
      result?.message ||
      `Unable to book ${formatShortDate(group.date)}.`
    );
  }

  const booking =
    result?.data?.booking ||
    result?.data ||
    result?.booking ||
    result;

  const bookingData =
    booking?.booking ||
    booking?.data?.booking ||
    booking?.data ||
    booking;

  const documentId = String(
    bookingData?.documentId ||
    bookingData?.document_id ||
    ""
  );

  if (!documentId) {
    throw new Error(
      `Booking for ${formatShortDate(group.date)} was created, but the API did not return its documentId. Please check the booking controller response before submitting payment.`
    );
  }

  return {
    documentId,
    bookingNumber: bookingData?.bookingNumber || "Created",
    date: group.date,
    totalAmount: Number(bookingData?.totalAmount ?? group.total),
  };
}

export default function BookingCartPage() {
  const [customerId, setCustomerId] = useState<number | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [items, setItems] = useState<CartItem[]>([]);

  const [devoteeName, setDevoteeName] = useState("");
  const [devoteePhone, setDevoteePhone] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [createdBookings, setCreatedBookings] =
    useState<CreatedBooking[]>([]);

  const [paymentOpen, setPaymentOpen] = useState(false);
  const [transactionId, setTransactionId] = useState("");
  const [paymentScreenshot, setPaymentScreenshot] = useState<File | null>(null);
  const [paymentSubmitting, setPaymentSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [paymentSuccess, setPaymentSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function initialize() {
      const id = await verifyCustomer();

      if (!active) return;

      if (!id) {
        sessionStorage.setItem(
          "sak_auth_return_to",
          "#booking-cart"
        );

        setAuthLoading(false);
        window.location.hash = "#profile";
        return;
      }

      setCustomerId(id);
      localStorage.setItem(CUSTOMER_ID_KEY, String(id));
      setItems(readCart(id));
      try {
        const savedPending = JSON.parse(
          localStorage.getItem(pendingPaymentKey(id)) || "[]"
        );
        if (Array.isArray(savedPending)) {
          setCreatedBookings(
            savedPending.filter(
              (booking: any) =>
                booking &&
                typeof booking.documentId === "string" &&
                typeof booking.date === "string" &&
                Number.isFinite(Number(booking.totalAmount))
            )
          );
        }
      } catch {
        localStorage.removeItem(pendingPaymentKey(id));
      }
      setAuthLoading(false);
    }

    void initialize();

    return () => {
      active = false;
    };
  }, []);

  // Persist cart changes.
  useEffect(() => {
    if (customerId === null || authLoading) return;

    saveCart(customerId, items);
  }, [customerId, items, authLoading]);

  // Refresh cart when another page adds an item.
  useEffect(() => {
    if (customerId === null) return;

    const key = cartKey(customerId);

    const refresh = () => {
      setItems(readCart(customerId));
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === key) refresh();
    };

    window.addEventListener("booking-cart-updated", refresh);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("booking-cart-updated", refresh);
      window.removeEventListener("storage", handleStorage);
    };
  }, [customerId]);

  const groups = useMemo(
    () => buildBookingGroups(items),
    [items]
  );

  const grandTotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + Number(item.unitPrice),
        0
      ),
    [items]
  );

  const totalPoojas = items.length;

  function removeItem(cartId: string) {
    setItems((previous) =>
      previous.filter((item) => item.cartId !== cartId)
    );
  }

  function removeBookingGroup(groupKey: string) {
    setItems((previous) =>
      previous.filter(
        (item) => item.bookingDate !== groupKey
      )
    );
  }

  async function handleCheckout() {
    if (createdBookings.length > 0) {
      setPaymentError("");
      setPaymentOpen(true);
      return;
    }

    setError("");
    setSuccess("");
    setCreatedBookings([]);

    if (!customerId || !items.length) {
      setError("Your cart is empty or your login session has expired.");
      return;
    }

    if (!devoteeName.trim()) {
      setError("Please enter the devotee name.");
      return;
    }

    if (devoteeName.trim().length > 150) {
      setError("Devotee name must be 150 characters or fewer.");
      return;
    }

    if (
      devoteePhone.trim() &&
      !/^[+0-9\s()-]{7,20}$/.test(devoteePhone.trim())
    ) {
      setError("Please enter a valid contact number.");
      return;
    }

    setSubmitting(true);

    const checkoutItems = [...items];
    const checkoutGroups = buildBookingGroups(checkoutItems);
    const completed: CreatedBooking[] = [];

    try {
      const verifiedId = await verifyCustomer();

      if (!verifiedId || verifiedId !== customerId) {
        sessionStorage.setItem(
          "sak_auth_return_to",
          "#booking-cart"
        );

        window.location.hash = "#profile";

        throw new Error(
          "Your session has expired. Please log in again."
        );
      }

      // Each booking date is submitted as a separate booking.
      for (const group of checkoutGroups) {
        const created = await createBooking(
          group,
          devoteeName.trim(),
          devoteePhone.trim()
        );

        completed.push(created);
      }

      setCreatedBookings(completed);
      localStorage.setItem(
        pendingPaymentKey(customerId),
        JSON.stringify(completed)
      );
      setSuccess("");
      setPaymentError("");
      setPaymentSuccess("");
      setTransactionId("");
      setPaymentScreenshot(null);
      setPaymentOpen(true);
    } catch (err) {
      // Remove successfully created booking groups only.
      if (completed.length > 0) {
        const completedKeys = new Set(
          completed.map(
            (booking) =>
              booking.date
          )
        );

        const remaining = checkoutItems.filter(
          (item) =>
            !completedKeys.has(
              item.bookingDate
            )
        );

        setItems(remaining);
        setCreatedBookings(completed);
        localStorage.setItem(
          pendingPaymentKey(customerId),
          JSON.stringify(completed)
        );

        setSuccess(
          `${completed.length} booking(s) were created. Other bookings remain in your cart.`
        );
      }

      setError(
        err instanceof Error ? err.message : "Checkout failed."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePaymentSubmit() {
    setPaymentError("");
    setPaymentSuccess("");

    if (!createdBookings.length) {
      setPaymentError("No created bookings were found. Please create your bookings first.");
      return;
    }

    const cleanTransactionId = transactionId.trim();

    if (!cleanTransactionId && !paymentScreenshot) {
      setPaymentError("Please enter your UPI transaction ID or upload a payment screenshot.");
      return;
    }

    if (paymentScreenshot) {
      if (!paymentScreenshot.type.startsWith("image/")) {
        setPaymentError("Please upload an image file.");
        return;
      }
      if (paymentScreenshot.size > 5 * 1024 * 1024) {
        setPaymentError("Payment screenshot must be 5 MB or smaller.");
        return;
      }
    }

    setPaymentSubmitting(true);

    try {
      const formData = new FormData();
      formData.append(
        "bookingDocumentIds",
        JSON.stringify(createdBookings.map((booking) => booking.documentId))
      );

      if (cleanTransactionId) {
        formData.append("transactionId", cleanTransactionId);
      }

      if (paymentScreenshot) {
        formData.append("paymentScreenshot", paymentScreenshot);
      }

      const response = await fetch(`${API_URL}/payments/submit`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result?.error?.message ||
          result?.message ||
          "Unable to submit payment details. Please try again."
        );
      }

      const paidDates = new Set(createdBookings.map((booking) => booking.date));
      const remainingItems = items.filter((item) => !paidDates.has(item.bookingDate));
      saveCart(customerId!, remainingItems);
      setItems(remainingItems);
      localStorage.removeItem(pendingPaymentKey(customerId!));
      setDevoteeName("");
      setDevoteePhone("");
      setPaymentSuccess(
        "Your payment proof has been submitted. Your order is now processing and will be confirmed after admin verification."
      );

      // Payment and bookings are now stored in the backend against this customer.
      // Clear only the completed cart, then open the customer's order history.
      const paymentDocumentId = String(
        result?.payment?.documentId || result?.data?.payment?.documentId || ""
      );

      setCreatedBookings([]);
      setPaymentOpen(false);
      setTransactionId("");
      setPaymentScreenshot(null);

      const targetHash = paymentDocumentId
        ? `#profile?order=${encodeURIComponent(paymentDocumentId)}`
        : "#profile?tab=orders";

      window.history.pushState(null, "", targetHash);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setPaymentError(
        err instanceof Error ? err.message : "Payment submission failed."
      );
    } finally {
      setPaymentSubmitting(false);
    }
  }

  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fbf8f1] pt-24">
        <div className="text-center">
          <Loader2
            size={32}
            className="mx-auto animate-spin text-[#681522]"
          />
          <p className="mt-3 text-sm text-stone-600">
            Loading your booking cart...
          </p>
        </div>
      </main>
    );
  }

  if (customerId === null) return null;

  return (
    <main className="min-h-screen bg-[#fbf8f1] pb-20 pt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">

        {/* Header */}
         

        {/* Alerts */}
        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p className="flex-1">{error}</p>
            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
              className="cursor-pointer rounded-md px-2 py-1 text-lg hover:bg-red-100"
            >
              ×
            </button>
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 size={19} />
              {success}
            </div>

            {createdBookings.map((booking, index) => (
              <div
                key={`${booking.bookingNumber}-${index}`}
                className="mt-3 rounded-lg bg-white/80 p-3 text-sm"
              >
                <p className="font-bold">
                  Booking Number: {booking.bookingNumber}
                </p>
                <p className="mt-1 text-xs text-stone-600">
                  {formatDate(booking.date)}
                </p>
              </div>
            ))}
          </div>
        )}

        {paymentSuccess && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm leading-6 text-emerald-900">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 size={19} />
              Payment submitted successfully
            </div>
            <p className="mt-2">{paymentSuccess}</p>
          </div>
        )}

        {items.length === 0 ? (
          <section className="rounded-2xl border border-[#e8dfd0] bg-white px-6 py-20 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f8f1e6]">
              <ShoppingCart size={30} className="text-[#681522]" />
            </div>

            <h2 className="mt-5 text-xl font-bold text-[#58131d]">
              Your cart is empty
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-stone-500">
              You haven't added any poojas yet. Browse the available
              offerings and select your preferred date.
            </p>

            <a
              href="#online-booking"
              className="cursor-pointer mt-6 inline-flex items-center gap-2 rounded-xl bg-[#681522] px-6 py-3 text-sm font-bold text-white hover:bg-[#4e101a]"
            >
              Browse Poojas
              <ArrowRight size={16} />
            </a>
          </section>
        ) : (
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">

            {/* Booking cards */}
            <section className="space-y-5 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#58131d]">
                  Your Selected Bookings
                </h2>
                <span className="text-xs text-stone-500">
                  {groups.length} separate booking
                  {groups.length === 1 ? "" : "s"}
                </span>
              </div>

              {groups.map((group, index) => (
                <article
                  key={group.key}
                  className="overflow-hidden rounded-2xl border border-[#e8dfd0] bg-white shadow-sm"
                >
                  {/* Booking date header */}
                  <div className="border-b border-[#eee6da] bg-[#f8f3e9] px-5 py-5 sm:px-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-800">
                          Booking {String(index + 1).padStart(2, "0")}
                        </p>

                        <h3 className="mt-2 flex items-center gap-2 text-lg font-extrabold text-[#58131d]">
                          <CalendarDays size={19} />
                          {formatDate(group.date)}
                        </h3>
                      </div>

                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => removeBookingGroup(group.key)}
                        className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 size={14} />
                        Remove Booking
                      </button>
                    </div>
                  </div>

                  {/* Poojas belonging to this booking date */}
                  <div className="divide-y divide-stone-100">
                    {group.items.map((item) => (
                      <div
                        key={item.cartId}
                        className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-6"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-bold text-[#58131d]">
                              {item.offeringName}
                            </h4>

                            <span className={`rounded-full px-2 py-1 text-[9px] font-bold uppercase tracking-wide ${
                              item.availabilityType === "SPECIAL"
                                ? "bg-amber-100 text-amber-900"
                                : "bg-stone-100 text-stone-600"
                            }`}>
                              {item.availabilityType === "SPECIAL"
                                ? "Special"
                                : "Daily"}
                            </span>
                          </div>

                          <p className="mt-2 flex items-center gap-2 text-xs text-stone-500">
                            <Star size={13} className="text-amber-700" />
                            Nakshatra: {item.nakshatraName}
                          </p>

                          <p className="mt-1 text-xs text-stone-400">
                            Booking date: {formatShortDate(item.bookingDate)}
                          </p>
                        </div>

                        <div className="flex items-center gap-4">
                          <p className="whitespace-nowrap font-bold text-[#58131d]">
                            ₹{money(Number(item.unitPrice))}
                          </p>

                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => removeItem(item.cartId)}
                            aria-label={`Remove ${item.offeringName}`}
                            title="Remove pooja"
                            className="cursor-pointer rounded-lg p-2 text-stone-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Group total */}
                  <div className="flex items-center justify-between border-t border-[#eee6da] bg-[#fcfaf6] px-5 py-4 sm:px-6">
                    <div>
                      <p className="text-xs font-semibold text-stone-500">
                        This booking subtotal
                      </p>
                      <p className="mt-1 text-xs text-stone-400">
                        {group.items.length} pooja(s)
                      </p>
                    </div>

                    <p className="text-xl font-extrabold text-[#58131d]">
                      ₹{money(group.total)}
                    </p>
                  </div>
                </article>
              ))}

              <a
                href="#online-booking"
                className="cursor-pointer inline-flex items-center gap-2 rounded-xl border border-[#e8dfd0] bg-white px-5 py-3 text-sm font-bold text-[#681522] transition hover:bg-[#f8f3e9]"
              >
                <ShoppingBag size={16} />
                Continue Shopping
              </a>
            </section>

            {/* Checkout panel */}
            <aside className="lg:sticky lg:top-24 lg:col-span-4">
              <div className="overflow-hidden rounded-2xl border border-[#e8dfd0] bg-white shadow-sm">
                <div className="bg-[#58131d] px-5 py-5 text-white">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-200">
                    Order Summary
                  </p>

                  <h2 className="mt-2 text-xl font-extrabold">
                    Booking Details
                  </h2>

                  <p className="mt-1 text-xs text-white/70">
                    Review your total before confirming.
                  </p>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-stone-500">Total poojas</span>
                      <span className="font-bold text-[#58131d]">
                        {totalPoojas}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-stone-500">
                        Booking dates
                      </span>
                      <span className="font-bold text-[#58131d]">
                        {groups.length}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl bg-[#faf7f1] p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#58131d]">
                      Booking Schedule
                    </p>

                    <div className="mt-3 space-y-3">
                      {groups.map((group) => (
                        <div
                          key={group.key}
                          className="flex items-start justify-between gap-3 border-b border-stone-200 pb-3 last:border-0 last:pb-0"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-stone-700">
                              {formatShortDate(group.date)}
                            </p>
                            <p className="mt-1 text-[11px] text-stone-500">
                              {group.items.length} pooja(s)
                            </p>
                          </div>

                          <p className="whitespace-nowrap text-xs font-bold text-[#58131d]">
                            ₹{money(group.total)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6">
                    <label
                      htmlFor="devotee-name"
                      className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-[#58131d] sm:text-base"
                    >
                      <UserRound size={17} />
                      Devotee Name <span className="text-red-600">*</span>
                      {!devoteeName.trim() && (
                        <span className="ml-auto rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-bold normal-case tracking-normal text-red-600">
                          Not filled
                        </span>
                      )}
                    </label>

                    <input
                      id="devotee-name"
                      type="text"
                      required
                      aria-required="true"
                      aria-invalid={!devoteeName.trim()}
                      value={devoteeName}
                      onChange={(event) =>
                        setDevoteeName(event.target.value)
                      }
                      maxLength={150}
                      placeholder="Please enter the devotee name"
                      className={`mt-2 min-h-12 w-full cursor-text rounded-xl border px-4 py-3 text-sm font-semibold text-stone-800 outline-none transition placeholder:font-medium placeholder:text-stone-400 focus:border-amber-700 focus:ring-2 focus:ring-amber-100 ${
                        !devoteeName.trim()
                          ? "border-red-300 bg-red-50/40"
                          : "border-stone-200 bg-white"
                      }`}
                    />
                  </div>

                  <div className="mt-5">
                    <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                      Contact Number
                    </label>

                    <input
                      type="tel"
                      value={devoteePhone}
                      onChange={(event) =>
                        setDevoteePhone(event.target.value)
                      }
                      maxLength={20}
                      placeholder="Mobile number (optional)"
                      className="mt-2 w-full rounded-xl border border-stone-200 px-4 py-3 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-100"
                    />
                  </div>

                  <div className="mt-6 border-t border-stone-100 pt-5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#58131d]">
                        Grand Total
                      </span>

                      <span className="text-2xl font-extrabold text-[#58131d]">
                        ₹{money(grandTotal)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleCheckout()}
                      disabled={submitting || !items.length}
                      className="cursor-pointer mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#681522] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#4e101a] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <Loader2
                            size={18}
                            className="animate-spin"
                          />
                          Creating Bookings...
                        </>
                      ) : (
                        <>
                          {createdBookings.length > 0 ? "Continue to Payment" : "Confirm Bookings"}
                          <ArrowRight size={17} />
                        </>
                      )}
                    </button>

                    <p className="mt-3 text-center text-[11px] leading-5 text-stone-500">
                      {createdBookings.length > 0
                        ? "Your bookings are created. Continue to submit your payment proof."
                        : "Your bookings will be created as pending. Payment confirmation is a separate step."}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#e8dfd0] bg-white p-4 text-xs leading-5 text-stone-500">
                <AlertCircle
                  size={15}
                  className="mt-0.5 shrink-0 text-amber-700"
                />
                <p>
                  Each date is a separate booking. Removing one booking will not remove
                  your other selected dates.
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>

      {paymentOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-dialog-title"
        >
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 bg-[#58131d] px-5 py-5 text-white sm:px-7">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-200">
                  Secure payment submission
                </p>
                <h2 id="payment-dialog-title" className="mt-2 text-xl font-extrabold sm:text-2xl">
                  Complete Your Payment
                </h2>
                <p className="mt-1 text-xs text-white/75">
                  One payment for all selected booking dates.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPaymentOpen(false)}
                disabled={paymentSubmitting}
                aria-label="Close payment window"
                className="cursor-pointer rounded-lg p-2 text-white/80 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed"
              >
                <X size={21} />
              </button>
            </div>

            <div className="max-h-[75vh] space-y-5 overflow-y-auto p-5 sm:p-7">
              <div className="rounded-xl border border-amber-200 bg-[#fffaf0] p-4 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-stone-600">
                  Total amount to pay
                </p>
                <p className="mt-2 text-3xl font-black text-[#58131d]">
                  ₹{money(createdBookings.reduce((sum, booking) => sum + booking.totalAmount, 0))}
                </p>
                <p className="mt-1 text-xs text-stone-500">
                  {createdBookings.length} booking(s)
                </p>
              </div>

              <div className="rounded-xl border border-stone-200 p-4">
                <h3 className="text-sm font-extrabold text-[#58131d]">
                  Scan QR code to pay
                </h3>
                <div className="mt-3 flex justify-center rounded-xl bg-white p-3">
                  <img
                    src="/assets/qr.jpg"
                    alt="Sri Ayyappa Kshetram UPI payment QR code"
                    className="h-auto max-h-72 w-full max-w-[280px] object-contain"
                  />
                </div>
                <p className="mt-2 text-center text-xs text-stone-500">
                  Scan using any UPI app and pay the exact amount shown above.
                </p>
              </div>

              <div>
                <label htmlFor="payment-transaction-id" className="text-sm font-bold text-[#58131d]">
                  UPI Transaction ID / UTR
                  <span className="ml-2 text-xs font-medium text-stone-400">(optional if screenshot uploaded)</span>
                </label>
                <input
                  id="payment-transaction-id"
                  type="text"
                  value={transactionId}
                  onChange={(event) => setTransactionId(event.target.value)}
                  maxLength={100}
                  placeholder="Enter your UPI transaction ID"
                  className="mt-2 min-h-12 w-full rounded-xl border border-stone-200 px-4 py-3 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-100"
                />
              </div>

              <div>
                <label htmlFor="payment-screenshot" className="text-sm font-bold text-[#58131d]">
                  Payment Screenshot
                  <span className="ml-2 text-xs font-medium text-stone-400">(optional if UTR entered)</span>
                </label>
                <label
                  htmlFor="payment-screenshot"
                  className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-stone-300 bg-stone-50 px-4 py-5 text-center transition hover:border-amber-700 hover:bg-amber-50/50"
                >
                  <Upload size={22} className="text-[#681522]" />
                  <span className="mt-2 text-sm font-bold text-stone-700">
                    {paymentScreenshot ? paymentScreenshot.name : "Choose payment screenshot"}
                  </span>
                  <span className="mt-1 text-xs text-stone-500">Image only · Maximum 5 MB</span>
                </label>
                <input
                  id="payment-screenshot"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(event) => setPaymentScreenshot(event.target.files?.[0] || null)}
                />
                {paymentScreenshot && (
                  <button
                    type="button"
                    onClick={() => setPaymentScreenshot(null)}
                    className="mt-2 cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                  >
                    Remove selected screenshot
                  </button>
                )}
              </div>

              {paymentError && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <p>{paymentError}</p>
                </div>
              )}

              <div className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900">
                Your bookings will remain pending until the temple administrator verifies your payment. Submitting proof does not automatically confirm your bookings.
              </div>

              <button
                type="button"
                onClick={() => void handlePaymentSubmit()}
                disabled={paymentSubmitting}
                className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#681522] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#4e101a] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {paymentSubmitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Submitting Payment Proof...
                  </>
                ) : (
                  <>
                    Submit Payment Details
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
