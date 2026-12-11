
import api from "./api";

export interface StrapiMedia {
  id: number;
  documentId: string;
  url: string;
  name: string;
  alternativeText?: string | null;
}

export interface Deity {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  description?: string;
  image?: StrapiMedia | null;
  isActive: boolean;
  sortOrder: number;
  offerings?: Offering[];
}

export interface Offering {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  price: number;
  description?: unknown;
  image?: StrapiMedia | null;
  bookingType: "SINGLE_DAY" | "MULTIPLE_DAY" | "E_KANIKA";
  isActive: boolean;
  sortOrder: number;
  deity?: Deity | null;
}

export interface Nakshatra {
  id: number;
  documentId: string;
  name: string;
  isActive: boolean;
}

interface StrapiListResponse<T> {
  data: T[];
  meta: {
    pagination?: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

// Fetch active deities
export const getDeities = async (): Promise<Deity[]> => {
  const response = await api.get<StrapiListResponse<Deity>>(
    "/deities",
    {
      params: {
        "filters[isActive][$eq]": true,
        "sort[0]": "sortOrder:asc",
        "populate[image]": true,
      },
    }
  );

  return response.data.data;
};

// Fetch active offerings with deity and image
export const getOfferings = async (): Promise<Offering[]> => {
  const response = await api.get<StrapiListResponse<Offering>>(
    "/offerings",
    {
      params: {
        "filters[isActive][$eq]": true,
        "sort[0]": "sortOrder:asc",
        "populate[image]": true,
        "populate[deity]": true,
      },
    }
  );

  return response.data.data;
};

// Fetch active Nakshatras
export const getNakshatras = async (): Promise<Nakshatra[]> => {
  const response = await api.get<StrapiListResponse<Nakshatra>>(
    "/nakshatras",
    {
      params: {
        "filters[isActive][$eq]": true,
        "sort[0]": "name:asc",
      },
    }
  );

  return response.data.data;
};
