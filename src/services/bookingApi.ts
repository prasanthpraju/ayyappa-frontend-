
const API_URL = (
  import.meta.env.VITE_STRAPI_URL || "http://localhost:1337"
).replace(/\/$/, "");

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_URL}/api${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => null);

  if (!response.ok || result?.success === false) {
    throw new Error(
      result?.message ||
        result?.error?.message ||
        `Request failed (${response.status})`,
    );
  }

  return result as T;
}

// Actual response from Offering Schedule API
interface RawAvailabilitySlot {
  documentId: string;
  scheduleDate: string;
  startTime: string;
  endTime: string;
  capacity: number;
  booked: number;
  available: number;
  isAvailable: boolean;
  offering: {
    documentId: string;
    name: string;
  };
}

interface RawAvailabilityResponse {
  success: boolean;
  data: RawAvailabilitySlot[];
}

export interface AvailabilitySlot {
  documentId: string;
  name: string;
  scheduleDate: string;
  startTime: string;
  endTime: string;
  capacity: number;
  booked: number;
  remaining: number;
  isAvailable: boolean;
}

export interface AvailabilityResponse {
  offering: {
    documentId: string;
    name: string;
  };
  date: string;
  slots: AvailabilitySlot[];
}

export interface CalendarAvailabilityDay {
  date: string;
  slots: AvailabilitySlot[];
  isAvailable: boolean;
}

export interface BookingItemRequest {
  offering: string;
  timeSlot: string;
  devoteeName: string;
  nakshatra?: string;
  quantity: number;
  dates: string[];
}

export interface SubmitBookingRequest {
  customerName: string;
  customerPhone: string;
  bookingType: "SINGLE_DAY" | "MULTIPLE_DAY";
  items: BookingItemRequest[];
}

export interface CreatedBooking {
  id: number;
  documentId: string;
  bookingNumber: string;
  bookingDate: string;
  endDate?: string;
  bookingType: string;
  bookingStatus: string;
  totalAmount: number;
  customerName: string;
  customerPhone: string;
  items: unknown[];
}

export interface SubmitBookingResponse {
  success: boolean;
  message: string;
  data: CreatedBooking;
}

function formatSlotName(startTime: string, endTime: string) {
  const format = (value: string) => {
    const [hours, minutes] = value.split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);

    return date.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return `${format(startTime)} - ${format(endTime)}`;
}

/**
 * Fetch available time slots for one offering and one date.
 */
export async function getAvailability(
  offeringDocumentId: string,
  date: string,
): Promise<AvailabilityResponse> {
  const params = new URLSearchParams({
    offering: offeringDocumentId,
    date,
  });

  const result = await apiRequest<RawAvailabilityResponse>(
    `/offering-schedules/availability?${params.toString()}`,
  );

  const rawSlots = result.data || [];

  const slots: AvailabilitySlot[] = rawSlots.map((slot) => ({
    documentId: slot.documentId,
    name: formatSlotName(slot.startTime, slot.endTime),
    scheduleDate: slot.scheduleDate,
    startTime: slot.startTime,
    endTime: slot.endTime,
    capacity: Number(slot.capacity),
    booked: Number(slot.booked),
    remaining: Number(slot.available),
    isAvailable: slot.isAvailable && Number(slot.available) > 0,
  }));

  return {
    offering: rawSlots[0]?.offering || {
      documentId: offeringDocumentId,
      name: "",
    },
    date,
    slots,
  };
}

/**
 * Fetch availability for the next N days.
 */
export async function getCalendarAvailability(
  offeringDocumentId: string,
  numberOfDays = 30,
): Promise<CalendarAvailabilityDay[]> {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const dates = Array.from({ length: numberOfDays }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  });

  return Promise.all(
    dates.map(async (date) => {
      const availability = await getAvailability(
        offeringDocumentId,
        date,
      );

      return {
        date,
        slots: availability.slots,
        isAvailable: availability.slots.some(
          (slot) => slot.isAvailable && slot.remaining > 0,
        ),
      };
    }),
  );
}

/**
 * Existing booking submission API.
 * Keep for the later checkout implementation.
 */
export async function submitBooking(
  payload: SubmitBookingRequest,
): Promise<CreatedBooking> {
  const result = await apiRequest<SubmitBookingResponse>(
    "/bookings/submit",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );

  return result.data;
}
