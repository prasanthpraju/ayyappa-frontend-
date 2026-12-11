
import strapi from "./strapi";

export interface Deity {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  Description?: string;
  isActive: boolean;
  sortOrder: number;
  image?: {
    url: string;
    alternativeText?: string | null;
  } | null;
}

export const getDeities = async (): Promise<Deity[]> => {
  const response = await strapi.get("/deities", {
    params: {
      "filters[isActive][$eq]": true,
      "sort[0]": "sortOrder:asc",
      populate: "image",
    },
  });

  return response.data.data;
};
