import type {
  CommunityPost,
  CommunityAdvertisement,
} from "../types/community";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:1337/api"
).replace(/\/+$/, "");

const STRAPI_URL = (
  import.meta.env.VITE_STRAPI_URL || API_URL.replace(/\/api$/, "")
).replace(/\/+$/, "");

interface StrapiResponse<T> {
  data?: T;
  error?: {
    message?: string;
    status?: number;
  };
}

export interface LikeResponse {
  liked: boolean;
  likeCount: number;
}

export interface ShareResponse {
  shareCount: number;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(
      error?.error?.message ||
        error?.message ||
        `API request failed: ${response.status}`
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export function getMediaUrl(url?: string | null): string {
  if (!url) return "";

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return `${STRAPI_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

export async function getCommunityPosts(): Promise<CommunityPost[]> {
  const result = await request<StrapiResponse<CommunityPost[]>>(
    "/community-posts?populate=*&sort=createdAt:desc"
  );

  return Array.isArray(result.data) ? result.data : [];
}

export async function toggleCommunityPostLike(
  documentId: string,
  liked: boolean
): Promise<LikeResponse> {
  if (!documentId) {
    throw new Error("Post ID is required.");
  }

  return request<LikeResponse>(
    `/community-posts/${encodeURIComponent(documentId)}/like`,
    {
      method: "POST",
      body: JSON.stringify({ liked }),
    }
  );
}

export async function shareCommunityPost(
  documentId: string
): Promise<ShareResponse> {
  if (!documentId) {
    throw new Error("Post ID is required.");
  }

  return request<ShareResponse>(
    `/community-posts/${encodeURIComponent(documentId)}/share`,
    { method: "POST" }
  );
}

export async function getCommunityAdvertisements(): Promise<
  CommunityAdvertisement[]
> {
  const result = await request<StrapiResponse<CommunityAdvertisement[]>>(
    "/community-advertisements?populate=media&sort=createdAt:desc"
  );

  if (!Array.isArray(result.data)) {
    return [];
  }

  return result.data.filter((ad) => ad.isActive === true && ad.publishedAt);
}