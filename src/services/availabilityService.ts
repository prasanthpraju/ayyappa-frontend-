
const API_URL =
  import.meta.env.VITE_STRAPI_URL || "http://localhost:1337";

export interface AvailableSlot {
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

export interface AvailableDate {
  date: string;
  availableSlots: AvailableSlot[];
}

export async function getOfferingAvailability(
  offeringId: string,
  date?: string,
): Promise<AvailableSlot[]> {
  const params = new URLSearchParams({
    offering: offeringId,
  });

  if (date) params.set("date", date);

  const response = await fetch(
    `${API_URL}/api/offering-schedules/availability?${params}`,
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.error?.message || "Unable to load availability",
    );
  }

  return result.data;
}

export async function getAvailableDates(
  offeringId: string,
): Promise<string[]> {
  const response = await fetch(
    `${API_URL}/api/offering-schedules/available-dates?offering=${encodeURIComponent(offeringId)}`,
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error("Unable to load available dates");
  }

  return result.data;
}
