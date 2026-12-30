import { useCallback, useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Image as ImageIcon,
  Video,
  Newspaper,
  Eye,
  Clock3,
  Bell,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import PostCard, { type CommunityPostCardData } from "../components/PostCard";
import AdvertisementSidebar from "../components/AdvertisementSidebar";
import LiveBroadcastCard from "../components/live/LiveBroadcastCard";

import {
  getCommunityPosts,
  toggleCommunityPostLike,
  shareCommunityPost,
} from "../services/communityApi";

import {
  getActiveLiveBroadcasts,
  getLiveThumbnailUrl,
  getLivePageUrl,
  type LiveBroadcast,
} from "../services/liveApi";

import type { CommunityPost } from "../types/community";

type FeedCategory = "All Posts" | "Photos" | "Videos";

const LIKED_POSTS_KEY = "ayyappa_community_liked_posts";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://192.168.1.9:1337/api"
).replace(/\/+$/, "");

const STRAPI_URL = (
  import.meta.env.VITE_STRAPI_URL || API_URL.replace(/\/api$/, "")
).replace(/\/+$/, "");

function getLikedPostIds(): string[] {
  try {
    const parsed: unknown = JSON.parse(
      localStorage.getItem(LIKED_POSTS_KEY) || "[]",
    );
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

function getMediaUrl(url?: string | null): string {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `${STRAPI_URL}/${url.replace(/^\/+/, "")}`;
}

function formatPostDate(date: string): string {
  const postDate = new Date(date);
  if (Number.isNaN(postDate.getTime())) return "";

  const diffMs = Date.now() - postDate.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHrs = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHrs / 24);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHrs < 24) return `${diffHrs}h`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d`;

  return postDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year:
      postDate.getFullYear() !== new Date().getFullYear()
        ? "numeric"
        : undefined,
  });
}

function mapCommunityPost(post: CommunityPost): CommunityPostCardData {
  const postData = post as CommunityPost & {
    authorName?: string;
    author?: { fullName?: string };
  };

  const firstMedia = post.media?.[0];
  const isVideo = firstMedia?.mime?.toLowerCase().startsWith("video/") ?? false;
  const mediaUrl = getMediaUrl(firstMedia?.url);

  return {
    id: post.id,
    author:
      postData.authorName ||
      postData.author?.fullName ||
      "Sri Ayyappa Kshetram",
    date: formatPostDate(post.createdAt),
    category: isVideo ? "Temple Video" : "Temple Updates",
    caption: post.caption || "",
    image: mediaUrl || undefined,
    likes: post.likeCount ?? 0,
    shares: post.shareCount ?? 0,
    mediaType: firstMedia ? (isVideo ? "video" : "image") : "none",
    verified: true,
  };
}

const categories: {
  label: FeedCategory;
  icon: typeof Newspaper;
}[] = [
  { label: "All Posts", icon: Newspaper },
  { label: "Photos", icon: ImageIcon },
  { label: "Videos", icon: Video },
];

export default function CommunityPage() {
  const [activeCategory, setActiveCategory] =
    useState<FeedCategory>("All Posts");

  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [adRefreshKey, setAdRefreshKey] = useState(0);

  const [likedPostIds, setLikedPostIds] = useState<string[]>(getLikedPostIds);
  const [likingPosts, setLikingPosts] = useState<number[]>([]);
  const [sharingPosts, setSharingPosts] = useState<number[]>([]);

  const [liveBroadcasts, setLiveBroadcasts] = useState<LiveBroadcast[]>([]);
  const [liveLoading, setLiveLoading] = useState(true);
  const [liveError, setLiveError] = useState("");

  const [currentTime, setCurrentTime] = useState(Date.now());

  const pullStartY = useRef<number | null>(null);
  const isPulling = useRef(false);

  const fetchPosts = useCallback(async (isSilent = false) => {
    try {
      setError("");
      if (isSilent) setRefreshing(true);
      else setLoading(true);

      const result = await getCommunityPosts();
      const sortedPosts = [...(result || [])].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );

      setPosts(sortedPosts);
    } catch (err) {
      console.error("Failed to load community posts:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load temple community posts.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const fetchLiveBroadcasts = useCallback(async () => {
    try {
      setLiveError("");
      const result = await getActiveLiveBroadcasts();
      setLiveBroadcasts(Array.isArray(result) ? result : []);
    } catch (err) {
      console.error("Failed to load live broadcasts:", err);
      setLiveError(
        err instanceof Error ? err.message : "Unable to load live broadcasts.",
      );
    } finally {
      setLiveLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPosts();
    void fetchLiveBroadcasts();

    const refreshTimer = window.setInterval(() => {
      void fetchLiveBroadcasts();
    }, 30_000);

    return () => window.clearInterval(refreshTimer);
  }, [fetchPosts, fetchLiveBroadcasts]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const handleFullRefresh = useCallback(async () => {
    setAdRefreshKey((prev) => prev + 1);
    await Promise.all([fetchPosts(true), fetchLiveBroadcasts()]);
  }, [fetchPosts, fetchLiveBroadcasts]);

  const handlePageTouchStart = (e: React.TouchEvent) => {
    if (window.scrollY === 0) {
      pullStartY.current = e.touches[0].clientY;
      isPulling.current = true;
    }
  };

  const handlePageTouchEnd = (e: React.TouchEvent) => {
    if (!isPulling.current || pullStartY.current === null) return;
    const distance = e.changedTouches[0].clientY - pullStartY.current;
    if (distance > 85 && window.scrollY === 0 && !refreshing) {
      void handleFullRefresh();
    }
    pullStartY.current = null;
    isPulling.current = false;
  };

  const visibleLiveBroadcasts = liveBroadcasts.filter((broadcast) => {
    const start = new Date(broadcast.startTime).getTime();
    const end = new Date(broadcast.endTime).getTime();

    return (
      Number.isFinite(start) &&
      Number.isFinite(end) &&
      end > start &&
      end > currentTime
    );
  });

  const visiblePosts = posts.filter((post) => {
    const media = post.media?.[0];
    const isVideo = media?.mime?.toLowerCase().startsWith("video/") ?? false;

    if (activeCategory === "All Posts") return true;
    if (activeCategory === "Photos") return Boolean(media) && !isVideo;
    return isVideo;
  });

  // Like or unlike a post and reflect the change in Strapi
  const toggleLike = async (postId: number) => {
    const post = posts.find((item) => item.id === postId);
    if (!post?.documentId || likingPosts.includes(postId)) return;

    const documentId = post.documentId;
    const isAlreadyLiked = likedPostIds.includes(documentId);
    const nextLiked = !isAlreadyLiked;

    setLikingPosts((current) => [...current, postId]);

    try {
      const result = await toggleCommunityPostLike(documentId, nextLiked);

      setLikedPostIds((current) => {
        const updated = result.liked
          ? [...new Set([...current, documentId])]
          : current.filter((id) => id !== documentId);

        localStorage.setItem(LIKED_POSTS_KEY, JSON.stringify(updated));
        return updated;
      });

      setPosts((current) =>
        current.map((item) =>
          item.id === postId
            ? {
                ...item,
                likeCount: Math.max(0, Number(result.likeCount ?? 0)),
              }
            : item,
        ),
      );
    } catch (err) {
      console.error("Failed to update like:", err);
      alert(
        err instanceof Error
          ? err.message
          : "Unable to update like. Please try again.",
      );
    } finally {
      setLikingPosts((current) => current.filter((id) => id !== postId));
    }
  };

  // Users can share anytime
  const sharePost = async (post: CommunityPostCardData) => {
    const originalPost = posts.find((item) => item.id === post.id);
    if (!originalPost || sharingPosts.includes(post.id)) return;

    const shareUrl = `${window.location.origin}${window.location.pathname}#community`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: post.author,
          text: post.caption,
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(`${post.caption}\n${shareUrl}`);
        alert("Post link copied!");
      }

      setSharingPosts((current) => [...current, post.id]);

      try {
        const result = await shareCommunityPost(originalPost.documentId);
        setPosts((current) =>
          current.map((item) =>
            item.id === post.id
              ? {
                  ...item,
                  shareCount: Math.max(0, Number(result.shareCount ?? 0)),
                }
              : item,
          ),
        );
      } catch (err) {
        console.error("Failed to update share count:", err);
      } finally {
        setSharingPosts((current) => current.filter((id) => id !== post.id));
      }
    } catch {
      // User cancelled share dialog.
    }
  };

  const navigateToLive = (broadcast: LiveBroadcast) => {
    const url = getLivePageUrl(broadcast);
    if (url.startsWith("http")) {
      window.location.assign(url);
    } else {
      window.location.hash = url.replace(/^#?/, "#");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main
      className="min-h-screen bg-[#f0f2f5] pb-16 pt-[72px]"
      onTouchStart={handlePageTouchStart}
      onTouchEnd={handlePageTouchEnd}
    >
      {refreshing && (
        <div className="flex items-center justify-center gap-2 bg-white py-2 text-xs font-medium text-[#681d28] shadow-sm">
          <LoaderCircle size={14} className="animate-spin" />
          Refreshing...
        </div>
      )}

      <div className="mx-auto flex max-w-[1160px] flex-col gap-4 px-2 py-3 sm:px-4 sm:py-5 lg:flex-row lg:items-start lg:justify-center lg:gap-7">
        {/* Center Feed Column */}
        <section className="order-2 w-full min-w-0 lg:order-1 lg:max-w-[680px]">
          {/* Facebook-style underline tab bar */}
          <div className="sticky top-[72px] z-20 mb-3 rounded-xl border border-gray-200 bg-white px-2 shadow-sm sm:mb-4">
            <div className="grid grid-cols-3">
              {categories.map(({ label, icon: Icon }) => {
                const active = activeCategory === label;

                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setActiveCategory(label)}
                    aria-pressed={active}
                    className={`relative flex items-center justify-center gap-2 py-3 text-xs font-semibold transition-colors sm:text-sm ${
                      active
                        ? "text-[#681d28]"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <Icon size={17} />
                    <span>{label}</span>
                    {active && (
                      <span className="absolute bottom-0 left-3 right-3 h-[3px] rounded-t-full bg-[#681d28]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {loading && (
            <div className="flex min-h-60 flex-col items-center justify-center rounded-xl border border-gray-200 bg-white shadow-sm">
              <LoaderCircle size={28} className="animate-spin text-[#681d28]" />
              <p className="mt-3 text-xs font-medium text-gray-500 sm:text-sm">
                Loading posts...
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="rounded-xl border border-red-200 bg-white px-5 py-10 text-center shadow-sm">
              <Newspaper size={32} className="mx-auto mb-3 text-red-400" />
              <h3 className="text-sm font-semibold text-gray-800 sm:text-base">
                Unable to load posts
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-xs text-gray-500 sm:text-sm">
                {error}
              </p>
              <button
                type="button"
                onClick={() => void handleFullRefresh()}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#681d28] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#4f151e] sm:text-sm"
              >
                <RefreshCw size={15} />
                Try again
              </button>
            </div>
          )}

          {!loading && !error && (
            <div className="space-y-4">
              {visiblePosts.map((communityPost) => (
                <PostCard
                  key={communityPost.documentId}
                  post={mapCommunityPost(communityPost)}
                  liked={likedPostIds.includes(communityPost.documentId)}
                  onLike={toggleLike}
                  onShare={sharePost}
                  isLiking={likingPosts.includes(communityPost.id)}
                  isSharing={sharingPosts.includes(communityPost.id)}
                />
              ))}

              {visiblePosts.length === 0 && (
                <div className="rounded-xl border border-gray-200 bg-white px-5 py-16 text-center shadow-sm">
                  <Newspaper className="mx-auto mb-3 text-gray-300" size={32} />
                  <h3 className="text-sm font-semibold text-gray-800 sm:text-base">
                    No posts yet
                  </h3>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Right Rail (Desktop sticky) / Story Row (Mobile top) */}
        <aside className="order-1 w-full space-y-4 lg:sticky lg:top-[84px] lg:order-2 lg:w-[320px] lg:shrink-0">
          {!liveLoading && !liveError && visibleLiveBroadcasts.length > 0 && (
            <div className="space-y-3">
              {visibleLiveBroadcasts.map((broadcast) => (
                <LiveBroadcastCard
                  key={broadcast.documentId}
                  title={broadcast.title}
                  description={broadcast.description}
                  thumbnail={getLiveThumbnailUrl(broadcast.thumbnail)}
                  startTime={broadcast.startTime}
                  endTime={broadcast.endTime}
                  onWatch={() => navigateToLive(broadcast)}
                />
              ))}
            </div>
          )}

          <AdvertisementSidebar refreshKey={adRefreshKey} />

          <section className="hidden rounded-xl border border-gray-200 bg-white p-4 shadow-sm lg:block">
            <div className="mb-3 flex items-center gap-2">
              <CalendarDays size={17} className="text-[#681d28]" />
              <h2 className="text-sm font-bold text-gray-900">
                Temple Information
              </h2>
            </div>

            <div className="rounded-lg border border-[#f2e7d0] bg-[#fffaf0] p-3">
              <div className="flex gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#681d28] text-[#f4d58a]">
                  <Bell size={16} />
                </div>

                <div>
                  <h3 className="text-xs font-bold text-[#681d28]">
                    Stay Updated
                  </h3>
                  <p className="mt-0.5 text-[11px] leading-4 text-gray-600">
                    Check temple announcements for the latest events and
                    schedules.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-3 space-y-2 text-[11px] text-gray-500">
              <div className="flex items-center gap-2">
                <Clock3 size={14} className="shrink-0 text-[#a36b16]" />
                <span>Temple timings and schedules</span>
              </div>
              <div className="flex items-center gap-2">
                <Eye size={14} className="shrink-0 text-[#a36b16]" />
                <span>Devotional updates and broadcasts</span>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}