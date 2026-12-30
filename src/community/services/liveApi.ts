const API_URL = (
  import.meta.env.VITE_API_URL || "http://192.168.1.9:1337/api"
).replace(/\/+$/, "");

const STRAPI_URL = API_URL.replace(/\/api$/, "");

export interface LiveBroadcast {
  id: number;
  documentId: string;
  title: string;
  description?: string | null;
  startTime: string;
  endTime: string;
  streamUrl?: string | null;
  livePageUrl?: string | null;
  adminBroadcastUrl?: string | null;
  isVisible: boolean;
  publishedAt?: string | null;
  thumbnail?: {
    id?: number;
    url?: string;
    alternativeText?: string | null;
  } | null;
}

export interface LiveKitTokenResponse {
  token: string;
  url: string;
  roomName: string;
  role: "host" | "viewer";
}

interface StrapiResponse<T> {
  data: T;
  meta?: unknown;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result?.error?.message ||
        `Live broadcast request failed (${response.status})`,
    );
  }

  return result as T;
}

export async function getActiveLiveBroadcasts(): Promise<LiveBroadcast[]> {
  let rawData: LiveBroadcast[] = [];

  try {
    const activeRes = await request<StrapiResponse<LiveBroadcast[]>>(
      "/live-broadcasts/active",
    );
    rawData = activeRes.data || [];
  } catch {
    const fallbackRes = await request<StrapiResponse<LiveBroadcast[]>>(
      "/live-broadcasts?populate=thumbnail&sort=startTime:asc&pagination[pageSize]=100",
    );
    rawData = fallbackRes.data || [];
  }

  const now = Date.now();

  return rawData
    .filter((event) => {
      const start = new Date(event.startTime).getTime();
      const end = new Date(event.endTime).getTime();

      return (
        event.isVisible === true &&
        Boolean(event.publishedAt) &&
        Number.isFinite(start) &&
        Number.isFinite(end) &&
        end > start &&
        end > now
      );
    })
    .sort(
      (a, b) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
    );
}

export async function getLiveBroadcast(
  documentId: string,
): Promise<LiveBroadcast | null> {
  if (!documentId) return null;

  const query = new URLSearchParams({
    "filters[documentId][$eq]": documentId,
    populate: "thumbnail",
  });

  const result = await request<StrapiResponse<LiveBroadcast[]>>(
    `/live-broadcasts?${query.toString()}`,
  );

  const event = result.data?.[0];
  if (!event || !event.publishedAt || event.isVisible !== true) {
    return null;
  }

  return event;
}

export async function getLiveKitToken(
  documentId: string,
  role: "host" | "viewer",
): Promise<LiveKitTokenResponse> {
  return request<LiveKitTokenResponse>(
    `/live-broadcasts/${encodeURIComponent(documentId)}/token?role=${role}`,
  );
}

export async function joinLiveViewer(
  documentId: string,
  sessionId: string,
): Promise<{ viewerCount: number }> {
  return request<{ viewerCount: number }>(
    `/live-broadcasts/${encodeURIComponent(documentId)}/viewers/join`,
    { method: "POST", body: JSON.stringify({ sessionId }) },
  );
}

export async function heartbeatLiveViewer(
  documentId: string,
  sessionId: string,
): Promise<{ viewerCount: number }> {
  return request<{ viewerCount: number }>(
    `/live-broadcasts/${encodeURIComponent(documentId)}/viewers/heartbeat`,
    { method: "POST", body: JSON.stringify({ sessionId }) },
  );
}

export async function leaveLiveViewer(
  documentId: string,
  sessionId: string,
): Promise<{ viewerCount: number }> {
  return request<{ viewerCount: number }>(
    `/live-broadcasts/${encodeURIComponent(documentId)}/viewers/leave`,
    { method: "POST", body: JSON.stringify({ sessionId }) },
  );
}

export function getLiveStatus(
  event: LiveBroadcast,
): "LIVE" | "SCHEDULED" | "OFFLINE" {
  const now = Date.now();
  const start = new Date(event.startTime).getTime();
  const end = new Date(event.endTime).getTime();

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    end <= start ||
    now >= end
  ) {
    return "OFFLINE";
  }

  if (now >= start) return "LIVE";
  return "SCHEDULED";
}

export function getLiveThumbnailUrl(
  thumbnail?: LiveBroadcast["thumbnail"],
): string {
  if (!thumbnail?.url) return "";
  if (/^https?:\/\//i.test(thumbnail.url)) return thumbnail.url;
  return `${STRAPI_URL}/${thumbnail.url.replace(/^\/+/, "")}`;
}

export function getLivePageUrl(event: LiveBroadcast): string {
  if (event.livePageUrl && event.livePageUrl.includes("#community/live/")) {
    return event.livePageUrl;
  }
  return `${window.location.origin}/#community/live/${encodeURIComponent(
    event.documentId,
  )}`;
}