import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  Clock3,
  Loader2,
  Minus,
  Plus,
  ShoppingCart,
  Star,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

interface BookingCartSchedule {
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
  schedules: BookingCartSchedule[];
  unitPrice: number;
  total: number;
}

const CART_KEY = "ayyappa-booking-cart";
const CART_EXPIRY_KEY = "ayyappa-booking-cart-expiry";
const CUSTOMER_ID_KEY = "sak_customer_id";
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:1337/api"
).replace(/\/$/, "");
const CART_TTL = 30 * 24 * 60 * 60 * 1000;

function getCustomerCartKey(customerId: number) {
  return `${CART_KEY}:${customerId}`;
}

function getCustomerCartExpiryKey(customerId: number) {
  return `${CART_EXPIRY_KEY}:${customerId}`;
}

function createId() {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
}

function toNumber(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeCartItem(raw: any): BookingCartItem | null {
  if (!raw || typeof raw !== "object") return null;

  const unitPrice = toNumber(raw.unitPrice, 0);

  let schedules: BookingCartSchedule[] = Array.isArray(raw.schedules)
    ? raw.schedules
        .filter((schedule: any) => schedule && typeof schedule === "object")
        .map((schedule: any) => ({
          scheduleId: String(
            schedule.scheduleId || schedule.documentId || createId(),
          ),
          date: String(schedule.date || schedule.scheduleDate || ""),
          startTime: String(schedule.startTime || ""),
          endTime: String(schedule.endTime || ""),
          quantity: Math.max(1, toNumber(schedule.quantity, 1)),
          available: Math.max(
            1,
            toNumber(
              schedule.available ?? schedule.remaining ?? schedule.capacity,
              schedule.quantity || 1,
            ),
          ),
        }))
    : [];

  if (
    schedules.length === 0 &&
    (raw.date || raw.scheduleDate) &&
    (raw.startTime || raw.endTime)
  ) {
    schedules = [
      {
        scheduleId: String(raw.scheduleId || createId()),
        date: String(raw.date || raw.scheduleDate || ""),
        startTime: String(raw.startTime || ""),
        endTime: String(raw.endTime || ""),
        quantity: Math.max(1, toNumber(raw.quantity, 1)),
        available: Math.max(
          1,
          toNumber(raw.available ?? raw.remaining, raw.quantity || 1),
        ),
      },
    ];
  }

  if (!schedules.length) return null;

  const totalQuantity = schedules.reduce(
    (sum, schedule) => sum + schedule.quantity,
    0,
  );

  return {
    cartId: String(raw.cartId || raw.id || createId()),
    offeringId: String(raw.offeringId || ""),
    offeringName: String(raw.offeringName || raw.name || "Pooja Offering"),
    deityName: String(raw.deityName || "Sri Ayyappa"),
    devoteeName: String(raw.devoteeName || ""),
    nakshatraId: String(raw.nakshatraId || ""),
    nakshatraName: String(
      raw.nakshatraName || raw.nakshatra || "Not provided",
    ),
    schedules,
    unitPrice,
    total: totalQuantity * unitPrice,
  };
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

    const data = localStorage.getItem(cartKey);
    if (!data) return [];

    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map(normalizeCartItem)
      .filter((item): item is BookingCartItem => item !== null);
  } catch (error) {
    console.error("Unable to read customer cart:", error);
    return [];
  }
}

function saveCart(customerId: number, items: BookingCartItem[]) {
  try {
    localStorage.setItem(getCustomerCartKey(customerId), JSON.stringify(items));
    localStorage.setItem(
      getCustomerCartExpiryKey(customerId),
      String(Date.now() + CART_TTL),
    );
    window.dispatchEvent(new Event("booking-cart-updated"));
  } catch (error) {
    console.error("Unable to save customer cart:", error);
  }
}

async function verifyCustomerSession(): Promise<number | null> {
  const requestMe = () =>
    fetch(`${API_URL}/customers/me`, {
      method: "GET",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    });

  try {
    let response = await requestMe();

    if (response.status === 401) {
      const refreshResponse = await fetch(`${API_URL}/customers/refresh`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });

      if (!refreshResponse.ok) return null;
      response = await requestMe();
    }

    if (!response.ok) return null;

    const result = await response.json();
    const customerId = Number(result?.customer?.id);

    return Number.isFinite(customerId) && customerId > 0 ? customerId : null;
  } catch (error) {
    console.error("Unable to verify customer session:", error);
    return null;
  }
}

function formatDate(date: string) {
  if (!date) return "Date unavailable";

  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(time: string) {
  if (!time) return "Time unavailable";

  const [hours, minutes] = time.split(":").map(Number);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return time;

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function calculateItemTotal(item: BookingCartItem) {
  const schedules = Array.isArray(item.schedules) ? item.schedules : [];

  const totalQuantity = schedules.reduce(
    (sum, schedule) => sum + toNumber(schedule.quantity, 0),
    0,
  );

  return totalQuantity * toNumber(item.unitPrice, 0);
}

export default function BookingCartPage() {
  const [customerId, setCustomerId] = useState<number | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [items, setItems] = useState<BookingCartItem[]>([]);
  const [checkoutMessage, setCheckoutMessage] = useState("");

  useEffect(() => {
    let mounted = true;

    async function initializeCart() {
      const authenticatedCustomerId = await verifyCustomerSession();

      if (!mounted) return;

      if (!authenticatedCustomerId) {
        sessionStorage.setItem("sak_auth_return_to", "#booking-cart");
        setCustomerId(null);
        setItems([]);
        setAuthLoading(false);
        window.location.hash = "#profile";
        return;
      }

      setCustomerId(authenticatedCustomerId);
      localStorage.setItem(CUSTOMER_ID_KEY, String(authenticatedCustomerId));
      setItems(readCart(authenticatedCustomerId));
      setAuthLoading(false);
    }

    void initializeCart();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (customerId === null || authLoading) return;
    saveCart(customerId, items);
  }, [customerId, items, authLoading]);

  useEffect(() => {
    if (customerId === null) return;

    const cartKey = getCustomerCartKey(customerId);
    const refreshCart = () => setItems(readCart(customerId));

    const handleStorage = (event: StorageEvent) => {
      if (event.key === cartKey) refreshCart();
    };

    window.addEventListener("booking-cart-updated", refreshCart);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("booking-cart-updated", refreshCart);
      window.removeEventListener("storage", handleStorage);
    };
  }, [customerId]);

  const removeItem = (cartId: string) => {
    setItems((previous) => previous.filter((item) => item.cartId !== cartId));
  };

  const removeSchedule = (cartId: string, scheduleId: string) => {
    setItems((previous) =>
      previous
        .map((item) => {
          if (item.cartId !== cartId) return item;

          const schedules = item.schedules.filter(
            (schedule) => schedule.scheduleId !== scheduleId,
          );

          return {
            ...item,
            schedules,
            total:
              schedules.reduce((sum, schedule) => sum + schedule.quantity, 0) *
              item.unitPrice,
          };
        })
        .filter((item) => item.schedules.length > 0),
    );
  };

  const updateQuantity = (
    cartId: string,
    scheduleId: string,
    quantity: number,
  ) => {
    if (quantity < 1) return;

    setItems((previous) =>
      previous.map((item) => {
        if (item.cartId !== cartId) return item;

        const schedules = item.schedules.map((schedule) => {
          if (schedule.scheduleId !== scheduleId) return schedule;

          return {
            ...schedule,
            quantity: Math.min(quantity, schedule.available),
          };
        });

        const updatedItem = { ...item, schedules };

        return {
          ...updatedItem,
          total: calculateItemTotal(updatedItem),
        };
      }),
    );
  };

  const grandTotal = useMemo(
    () => items.reduce((sum, item) => sum + calculateItemTotal(item), 0),
    [items],
  );

  const totalSchedules = useMemo(
    () =>
      items.reduce(
        (sum, item) =>
          sum + (Array.isArray(item.schedules) ? item.schedules.length : 0),
        0,
      ),
    [items],
  );

  const totalDevotees = useMemo(
    () =>
      items.reduce(
        (sum, item) =>
          sum +
          (Array.isArray(item.schedules)
            ? item.schedules.reduce(
                (scheduleSum, schedule) =>
                  scheduleSum + toNumber(schedule.quantity, 0),
                0,
              )
            : 0),
        0,
      ),
    [items],
  );

  const handleContinue = () => {
    if (!items.length || customerId === null) return;

    setCheckoutMessage(
      "Your cart is saved. Online payment and booking confirmation will be available once checkout is connected.",
    );
  };

  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-surface px-4 pt-24">
        <div className="flex flex-col items-center text-center">
          <Loader2
            size={30}
            className="animate-spin text-primary-container"
          />
          <p className="mt-3 text-sm font-semibold text-primary">
            Checking your account...
          </p>
        </div>
      </main>
    );
  }

  if (customerId === null) return null;

  return (
    <main className="min-h-screen w-full bg-surface pt-24 pb-16 sm:pt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        {/* PAGE HEADER */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-outline-variant/60 pb-6">
          <div>
            <p className="font-label-md uppercase text-secondary">
              Sri Ayyappa Kshetram &bull; K.K. Nagar
            </p>
            <h1 className="font-headline-lg mt-2 text-primary">
              Your Booking Cart
            </h1>
            <p className="font-body-sm mt-1.5 text-on-surface-variant">
              Review your selected poojas, devotee details, and time slots.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-lg border border-outline-variant/60 bg-surface-container-lowest px-4 py-2.5 text-sm font-semibold text-primary">
            <ShoppingCart size={17} className="text-secondary" />
            <span>
              {items.length} Offering{items.length === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        {/* EMPTY STATE */}
        {items.length === 0 ? (
          <div className="mt-8 rounded-xl border border-outline-variant/60 bg-surface-container-lowest px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface-container text-secondary">
              <ShoppingCart size={26} strokeWidth={1.7} />
            </div>

            <h2 className="font-headline-sm mt-4 text-primary">
              Your booking cart is empty
            </h2>

            <p className="font-body-sm mx-auto mt-2 max-w-md text-on-surface-variant">
              Select a pooja from Online Booking and choose your preferred dates
              and time slots.
            </p>

            <a
              href="#online-booking"
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary-container px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary"
            >
              Browse Poojas
              <ArrowRight size={16} />
            </a>
          </div>
        ) : (
          /* SPLIT LAYOUT: ITEMS LEFT, STICKY SUMMARY RIGHT */
          <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
            {/* LEFT COLUMN: CART ITEMS */}
            <div className="space-y-5 lg:col-span-8">
              {items.map((item) => (
                <article
                  key={item.cartId}
                  className="overflow-hidden rounded-xl border border-outline-variant/60 bg-surface-container-lowest"
                >
                  {/* Item Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/50 bg-surface-container-low px-5 py-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
                        {item.deityName || "Sri Ayyappa"}
                      </p>
                      <h2 className="font-title-lg mt-0.5 text-primary">
                        {item.offeringName}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.cartId)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
                    >
                      <Trash2 size={14} />
                      Remove
                    </button>
                  </div>

                  <div className="space-y-5 p-5">
                    {/* Devotee Info Strip */}
                    <div className="grid grid-cols-1 gap-3 rounded-lg border border-outline-variant/40 bg-surface p-3.5 sm:grid-cols-2">
                      <div className="flex items-center gap-2.5">
                        <UserRound
                          size={15}
                          className="shrink-0 text-secondary"
                        />
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-on-surface-variant">
                            Devotee
                          </p>
                          <p className="truncate text-sm font-semibold text-primary">
                            {item.devoteeName || "Not provided"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <Star size={15} className="shrink-0 text-secondary" />
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-on-surface-variant">
                            Nakshatra
                          </p>
                          <p className="truncate text-sm font-semibold text-primary">
                            {item.nakshatraName || "Not provided"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Schedules List */}
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
                          Selected Schedules
                        </h3>
                        <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                          {item.schedules.length} slot
                          {item.schedules.length === 1 ? "" : "s"}
                        </span>
                      </div>

                      <div className="space-y-3">
                        {item.schedules.map((schedule) => (
                          <div
                            key={schedule.scheduleId}
                            className="rounded-xl border border-outline-variant/50 bg-white p-4"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="space-y-1.5">
                                <p className="flex items-center gap-2 text-sm font-semibold text-primary">
                                  <CalendarDays
                                    size={15}
                                    className="text-secondary"
                                  />
                                  {formatDate(schedule.date)}
                                </p>

                                <p className="flex items-center gap-2 text-xs text-on-surface-variant">
                                  <Clock3
                                    size={14}
                                    className="text-secondary"
                                  />
                                  {formatTime(schedule.startTime)} –{" "}
                                  {formatTime(schedule.endTime)}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  removeSchedule(
                                    item.cartId,
                                    schedule.scheduleId,
                                  )
                                }
                                title="Remove this schedule"
                                aria-label="Remove schedule"
                                className="cursor-pointer rounded-md p-1.5 text-on-surface-variant transition-colors hover:bg-red-50 hover:text-red-600"
                              >
                                <X size={16} />
                              </button>
                            </div>

                            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-outline-variant/40 pt-3.5">
                              <div className="flex items-center gap-2.5">
                                <span className="text-xs font-medium text-on-surface-variant">
                                  Devotees:
                                </span>
                                <button
                                  type="button"
                                  disabled={schedule.quantity <= 1}
                                  onClick={() =>
                                    updateQuantity(
                                      item.cartId,
                                      schedule.scheduleId,
                                      schedule.quantity - 1,
                                    )
                                  }
                                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-outline-variant bg-white text-primary transition-colors hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <Minus size={14} />
                                </button>

                                <span className="min-w-6 text-center text-sm font-bold tabular-nums text-primary">
                                  {schedule.quantity}
                                </span>

                                <button
                                  type="button"
                                  disabled={
                                    schedule.quantity >= schedule.available
                                  }
                                  onClick={() =>
                                    updateQuantity(
                                      item.cartId,
                                      schedule.scheduleId,
                                      schedule.quantity + 1,
                                    )
                                  }
                                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-outline-variant bg-white text-primary transition-colors hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <Plus size={14} />
                                </button>
                              </div>

                              <p className="text-sm font-bold tabular-nums text-primary-container">
                                ₹
                                {(
                                  item.unitPrice * schedule.quantity
                                ).toLocaleString("en-IN")}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Item Subtotal */}
                    <div className="flex items-center justify-between border-t border-outline-variant/50 pt-4">
                      <span className="text-sm font-medium text-on-surface-variant">
                        {item.offeringName} Subtotal
                      </span>
                      <span className="text-base font-bold tabular-nums text-primary">
                        ₹{calculateItemTotal(item).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* RIGHT COLUMN: STICKY CART SUMMARY */}
            <aside className="lg:sticky lg:top-24 lg:col-span-4">
              <div className="rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-5 shadow-xs sm:p-6">
                <h2 className="font-title-lg border-b border-outline-variant/50 pb-4 text-primary">
                  Order Summary
                </h2>

                <div className="space-y-3 py-4 text-sm text-on-surface-variant">
                  <div className="flex justify-between">
                    <span>Offerings</span>
                    <span className="font-semibold tabular-nums text-primary">
                      {items.length}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span>Total Schedules</span>
                    <span className="font-semibold tabular-nums text-primary">
                      {totalSchedules}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span>Total Devotees</span>
                    <span className="font-semibold tabular-nums text-primary">
                      {totalDevotees}
                    </span>
                  </div>
                </div>

                <div className="flex items-baseline justify-between border-t border-outline-variant/50 pt-4">
                  <span className="text-sm font-semibold text-primary">
                    Grand Total
                  </span>
                  <span className="text-2xl font-bold tabular-nums text-primary-container">
                    ₹{grandTotal.toLocaleString("en-IN")}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleContinue}
                  disabled={!items.length}
                  className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary-container px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Continue to Checkout
                  <ArrowRight size={16} />
                </button>

                <a
                  href="#online-booking"
                  className="mt-2.5 inline-flex w-full cursor-pointer items-center justify-center rounded-lg border border-outline-variant px-5 py-2.5 text-xs font-semibold text-primary transition-colors hover:bg-surface-container-low"
                >
                  Add Another Pooja
                </a>

                {checkoutMessage && (
                  <div className="mt-4 rounded-lg border border-secondary-fixed-dim/60 bg-surface-container-low p-3 text-xs leading-5 text-on-surface-variant">
                    {checkoutMessage}
                  </div>
                )}

                <div className="mt-4 flex items-start gap-2 rounded-lg bg-surface p-3 text-xs leading-5 text-on-surface-variant">
                  <AlertCircle
                    size={15}
                    className="mt-0.5 shrink-0 text-secondary"
                  />
                  <p>
                    Availability is verified again before final confirmation.
                    Items in your cart do not reserve capacity.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}