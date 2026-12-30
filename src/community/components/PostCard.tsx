
import {
  Heart,
  Share2,
  MoreHorizontal,
  Play,
  CheckCircle2,
  Clock3,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { TEMPLE_IMAGES } from "../../data/templeData";

export interface CommunityPostCardData {
  id: number;
  author: string;
  date: string;
  category: string;
  caption: string;
  image?: string;
  likes: number;
  shares: number;
  mediaType: "image" | "video" | "none";
  verified?: boolean;
}

interface PostCardProps {
  post: CommunityPostCardData;
  liked: boolean;
  onLike: (postId: number) => void;
  onShare: (post: CommunityPostCardData) => void;
  isLiking?: boolean;
  isSharing?: boolean;
}

export default function PostCard({
  post,
  liked,
  onLike,
  onShare,
  isLiking = false,
  isSharing = false,
}: PostCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);

  const likeCount = Math.max(0, Number(post.likes) || 0);
  const shareCount = Math.max(0, Number(post.shares) || 0);

  // Automatically play videos when visible and pause when out of view.
  useEffect(() => {
    const video = videoRef.current;

    if (!video || post.mediaType !== "video") return;

    video.muted = true;
    video.playsInline = true;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
          video.play().catch(() => {
            setVideoPlaying(false);
          });
        } else {
          video.pause();
        }
      },
      { threshold: [0, 0.5, 1] }
    );

    observer.observe(video);

    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [post.image, post.mediaType]);

  return (
    <article className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#eadfce] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.035)] transition-shadow duration-300 hover:shadow-md">

      {/* Header */}
      <header className="flex items-start justify-between gap-3 px-3 pb-3 pt-4 sm:px-5">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-[#e8d5a5] bg-[#fff8e8] sm:h-12 sm:w-12">
            <img
              src={TEMPLE_IMAGES.logo}
              alt="Sri Ayyappa Kshetram"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <h3 className="max-w-full truncate text-sm font-bold text-[#42131b] sm:text-base">
                {post.author}
              </h3>

              {post.verified && (
                <CheckCircle2
                  size={15}
                  aria-label="Verified temple account"
                  className="shrink-0 fill-[#1d9bf0] text-white"
                />
              )}
            </div>

            <div className="mt-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-gray-500 sm:text-xs">
              <span className="inline-flex items-center gap-1">
                <Clock3 size={12} />
                {post.date}
              </span>

              <span>·</span>
              <span className="truncate">{post.category}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          aria-label="More post options"
          className="shrink-0 rounded-full p-2 text-gray-500 transition hover:bg-[#f8f1e8] hover:text-[#681d28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a87932]"
        >
          <MoreHorizontal size={21} />
        </button>
      </header>

      {/* Caption */}
      {post.caption && (
        <div className="px-3 pb-3 sm:px-5 sm:pb-4">
          <p className="whitespace-pre-line break-words text-sm leading-6 text-gray-700 sm:leading-7">
            {post.caption}
          </p>
        </div>
      )}

      {/* Media */}
      {post.image && post.mediaType !== "none" && (
        <div className="relative w-full overflow-hidden bg-[#f2eeea]">
          {post.mediaType === "video" ? (
            <>
              <video
                ref={videoRef}
                src={post.image}
                controls
                muted
                playsInline
                loop
                preload="metadata"
                aria-label="Temple community video"
                onPlay={() => setVideoPlaying(true)}
                onPause={() => setVideoPlaying(false)}
                className="block max-h-[560px] min-h-[180px] w-full bg-black object-contain sm:min-h-[260px]"
              />

              {!videoPlaying && (
                <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1.5 text-xs font-semibold text-white">
                  <Play size={12} fill="currentColor" />
                  Video
                </div>
              )}
            </>
          ) : (
            <img
              src={post.image}
              alt="Sri Ayyappa Kshetram community post"
              loading="lazy"
              className="block max-h-[560px] min-h-[180px] w-full object-contain sm:min-h-[260px]"
            />
          )}
        </div>
      )}

      {/* Engagement counts */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-3 py-3 sm:px-5">
        <div className="flex items-center gap-2 text-xs text-gray-600 sm:text-sm">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#681d28] text-white">
            <Heart size={12} fill="currentColor" />
          </span>

          <span aria-live="polite">
            <strong className="font-semibold text-gray-800">
              {likeCount.toLocaleString("en-IN")}
            </strong>{" "}
            {likeCount === 1 ? "like" : "likes"}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-gray-500 sm:text-sm">
          <Share2 size={14} />

          <span aria-live="polite">
            <strong className="font-semibold text-gray-700">
              {shareCount.toLocaleString("en-IN")}
            </strong>{" "}
            {shareCount === 1 ? "share" : "shares"}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-2 gap-2 p-2 sm:gap-3 sm:px-4 sm:py-3">
        <button
          type="button"
          onClick={() => onLike(post.id)}
          disabled={isLiking}
          aria-pressed={liked}
          aria-label={liked ? "Unlike this post" : "Like this post"}
          className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a87932] disabled:cursor-not-allowed disabled:opacity-60 ${
            liked
              ? "bg-[#f8e9eb] text-[#a51f36]"
              : "text-gray-600 hover:bg-[#f8f1e8] hover:text-[#681d28]"
          }`}
        >
          <Heart
            size={19}
            fill={liked ? "currentColor" : "none"}
          />

          {isLiking ? "Updating..." : liked ? "Liked" : "Like"}
        </button>

        <button
          type="button"
          onClick={() => onShare(post)}
          disabled={isSharing}
          aria-label="Share this post"
          className="flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-[#f8f1e8] hover:text-[#681d28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a87932] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Share2 size={18} />
          {isSharing ? "Sharing..." : "Share"}
        </button>
      </div>
    </article>
  );
}
