import api from "./api";

// ==========================================
// STRAPI MEDIA
// ==========================================

export interface StrapiMedia {
  id: number;
  documentId: string;
  url: string;
  name: string;
  alternativeText?: string | null;
  width?: number;
  height?: number;
  formats?: Record<string, unknown>;
}

// ==========================================
// POOJA / OFFERING
// ==========================================

export type OfferingAvailabilityType = "DAILY" | "SPECIAL";

export interface Offering {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  price: number;
  description?: unknown;
  image?: StrapiMedia | null;

  availabilityType: OfferingAvailabilityType;
  specialDates?: string[] | null;
  advanceBookingDays?: number;

  isActive: boolean;
  sortOrder: number;

  showAdvertisement: boolean;
  advertisementTitle?: string | null;
  advertisementDescription?: string | null;
  advertisementMedia?: StrapiMedia | null;
  advertisementStartDate?: string | null;
  advertisementEndDate?: string | null;
}

// ==========================================
// NAKSHATRA
// ==========================================

export interface Nakshatra {
  id: number;
  documentId: string;
  name: string;
  isActive: boolean;
}

// ==========================================
// STRAPI RESPONSE
// ==========================================

interface StrapiListResponse<T> {
  data: T[];
  meta?: {
    pagination?: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

// ==========================================
// FETCH ACTIVE POOJAS
// ==========================================

export const getOfferings = async (): Promise<Offering[]> => {
  const response = await api.get<StrapiListResponse<Offering>>(
    "/offerings",
    {
      params: {
        "filters[isActive][$eq]": true,
        "sort[0]": "sortOrder:asc",
        "pagination[page]": 1,
        "pagination[pageSize]": 100,
        "populate[image]": true,
      },
    }
  );

  return response.data.data;
};

// ==========================================
// FETCH ACTIVE NAKSHATRAS
// ==========================================

export const getNakshatras = async (): Promise<Nakshatra[]> => {
  const response = await api.get<StrapiListResponse<Nakshatra>>(
    "/nakshatras",
    {
      params: {
        "filters[isActive][$eq]": true,
        "sort[0]": "name:asc",
        "pagination[page]": 1,
        "pagination[pageSize]": 100,
      },
    }
  );

  return response.data.data;
};

// ==========================================
// GET POOJA BY DOCUMENT ID
// ==========================================

export const getOfferingById = async (
  documentId: string
): Promise<Offering | null> => {
  if (!documentId) return null;

  const response = await api.get<{ data: Offering }>(
    `/offerings/${encodeURIComponent(documentId)}`,
    {
      params: {
        "populate[image]": true,
      },
    }
  );

  return response.data.data || null;
};

// ==========================================
// GET NAKSHATRA BY DOCUMENT ID
// ==========================================

export const getNakshatraById = async (
  documentId: string
): Promise<Nakshatra | null> => {
  if (!documentId) return null;

  const response = await api.get<{ data: Nakshatra }>(
    `/nakshatras/${encodeURIComponent(documentId)}`
  );

  return response.data.data || null;
};

// ==========================================
// FETCH ACTIVE SPECIAL POOJA ADVERTISEMENTS
// ==========================================

export const getSpecialPoojaAdvertisements = async (): Promise<Offering[]> => {
  const response = await api.get<{
    success: boolean;
    date: string;
    count: number;
    data: Offering[];
  }>("/offerings/advertisements");

  return response.data.data || [];
};