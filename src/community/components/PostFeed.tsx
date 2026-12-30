import { useCallback, useEffect, useState } from "react";
import { Loader2, RefreshCw, Newspaper } from "lucide-react";

import type { CommunityPost } from "../types/community";
import { getCommunityPosts } from "../services/communityApi";
import PostCard from "./PostCard";

export default function PostFeed() {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPosts = useCallback(async () => {
    try {
      setError("");
      setLoading(true);

      const data = await getCommunityPosts();

      setPosts(data);
    } catch (err) {
      console.error("Failed to fetch community posts:", err);

      setError(
        err instanceof Error ? err.message : "Unable to load community posts.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  if (loading) {
    return (
      <div className="flex min-h-[250px] flex-col items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white">
        <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
        <p className="text-sm text-gray-500">Loading community posts...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-100 bg-white p-8 text-center">
        <p className="mb-3 text-sm text-red-600">{error}</p>

        <button
          type="button"
          onClick={fetchPosts}
          className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-700"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="flex min-h-[250px] flex-col items-center justify-center rounded-xl border border-gray-200 bg-white px-6 text-center">
        <Newspaper className="mb-3 h-10 w-10 text-gray-400" />

        <h3 className="text-base font-semibold text-gray-800">
          No community posts yet
        </h3>

        <p className="mt-2 max-w-sm text-sm text-gray-500">
          Temple updates, announcements, photos and videos will appear here once
          published by the administrator.
        </p>

        <button
          type="button"
          onClick={fetchPosts}
          className="mt-5 inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Community Posts</h2>

        <button
          type="button"
          onClick={fetchPosts}
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-500 hover:bg-gray-100 hover:text-orange-600"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      <div className="space-y-5">
        {posts.map((post) => (
          <PostCard
            key={post.documentId}
            post={post as unknown as Parameters<typeof PostCard>[0]["post"]}
            liked={false}
            onLike={() => {}}
            onShare={() => {}}
          />    
        ))}
      </div>
    </section>
  );
}
