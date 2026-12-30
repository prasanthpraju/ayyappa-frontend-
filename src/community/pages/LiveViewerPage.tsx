import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Radio,
  Users,
} from "lucide-react";
import { Room, RoomEvent, type RemoteTrack } from "livekit-client";

import {
  getLiveBroadcast,
  getLiveKitToken,
  getLiveStatus,
  getLiveThumbnailUrl,
  joinLiveViewer,
  heartbeatLiveViewer,
  leaveLiveViewer,
  type LiveBroadcast,
} from "../services/liveApi";

function getDocumentIdFromHash(): string {
  const hash = window.location.hash || "";
  const match = hash.match(/#community\/live\/([^/?#]+)/i);
  return match ? decodeURIComponent(match[1]) : "";
}

function getCountdown(targetTime: number, currentTime: number) {
  const difference = Math.max(0, targetTime - currentTime);
  return {
    days: Math.floor(difference / 86400000),
    hours: Math.floor((difference % 86400000) / 3600000),
    minutes: Math.floor((difference % 3600000) / 60000),
    seconds: Math.floor((difference % 60000) / 1000),
  };
}

export default function LiveViewerPage() {
  const [documentId, setDocumentId] = useState(getDocumentIdFromHash);
  const [broadcast, setBroadcast] = useState<LiveBroadcast | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [streamConnected, setStreamConnected] = useState(false);
  const [viewerCount, setViewerCount] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const roomRef = useRef<Room | null>(null);
  const sessionIdRef = useRef(
    `viewer-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
  );

  useEffect(() => {
    const onHash = () => setDocumentId(getDocumentIdFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let mounted = true;

    async function loadBroadcast() {
      if (!documentId) {
        setError("Invalid live broadcast link.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        const result = await getLiveBroadcast(documentId);
        if (!mounted) return;
        if (!result) {
          setBroadcast(null);
          setError("Live broadcast not found or not available.");
          return;
        }
        setBroadcast(result);
      } catch (err) {
        if (!mounted) return;
        setError(
          err instanceof Error ? err.message : "Unable to load live broadcast.",
        );
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void loadBroadcast();
    return () => {
      mounted = false;
    };
  }, [documentId]);

  useEffect(() => {
    if (!documentId || !broadcast) return;

    let active = true;
    const room = new Room({ adaptiveStream: true, dynacast: true });
    roomRef.current = room;

    const handleTrackSubscribed = (track: RemoteTrack) => {
      if (track.kind === "video" && videoRef.current) {
        track.attach(videoRef.current);
        setStreamConnected(true);
      }
      if (track.kind === "audio" && audioRef.current) {
        track.attach(audioRef.current);
      }
    };

    const handleTrackUnsubscribed = (track: RemoteTrack) => {
      track.detach();
      if (track.kind === "video") {
        setStreamConnected(false);
      }
    };

    const updateParticipants = () => {
      setViewerCount(Math.max(1, room.remoteParticipants.size));
    };

    room.on(RoomEvent.TrackSubscribed, handleTrackSubscribed);
    room.on(RoomEvent.TrackUnsubscribed, handleTrackUnsubscribed);
    room.on(RoomEvent.ParticipantConnected, updateParticipants);
    room.on(RoomEvent.ParticipantDisconnected, updateParticipants);

    async function connect() {
      try {
        const { token, url } = await getLiveKitToken(documentId, "viewer");
        if (!active) return;
        await room.connect(url, token);

        const joined = await joinLiveViewer(documentId, sessionIdRef.current);
        if (active) setViewerCount(joined.viewerCount);
      } catch (err) {
        console.error("LiveKit viewer connection failed:", err);
      }
    }

    void connect();

    const heartbeat = window.setInterval(() => {
      void heartbeatLiveViewer(documentId, sessionIdRef.current)
        .then((res) => {
          if (active) setViewerCount(res.viewerCount);
        })
        .catch(() => {});
    }, 15_000);

    return () => {
      active = false;
      window.clearInterval(heartbeat);
      void leaveLiveViewer(documentId, sessionIdRef.current).catch(() => {});
      room.disconnect();
      roomRef.current = null;
    };
  }, [documentId, broadcast]);

  const status = broadcast ? getLiveStatus(broadcast) : null;
  const thumbnailUrl = broadcast
    ? getLiveThumbnailUrl(broadcast.thumbnail)
    : "";
  const startMs = broadcast ? new Date(broadcast.startTime).getTime() : 0;
  const countdown = getCountdown(startMs, currentTime);

  const formattedDate = broadcast
    ? new Date(broadcast.startTime).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const formattedTime = broadcast
    ? new Date(broadcast.startTime).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf8f5] px-4 pt-16">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#681d28] border-t-transparent" />
          <p className="mt-4 text-sm text-gray-600">
            Loading live broadcast...
          </p>
        </div>
      </main>
    );
  }

  if (error || !broadcast) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf8f5] px-4 pt-16">
        <div className="w-full max-w-md rounded-2xl border border-[#ece2d8] bg-white p-8 text-center shadow-sm">
          <Radio className="mx-auto h-12 w-12 text-gray-400" />
          <h1 className="mt-4 text-xl font-bold text-gray-900">
            Broadcast unavailable
          </h1>
          <p className="mt-2 text-sm text-gray-600">{error}</p>
          <button
            type="button"
            onClick={() => {
              window.location.hash = "#community";
            }}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#681d28] px-5 py-3 text-sm font-semibold text-white hover:bg-[#4f151e]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Community
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf8f5] px-4 pb-16 pt-20">
      <div className="mx-auto max-w-4xl">
        <button
          type="button"
          onClick={() => {
            window.location.hash = "#community";
          }}
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#681d28] hover:text-[#4f151e]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Community
        </button>

        <section className="overflow-hidden rounded-2xl border border-[#ece2d8] bg-white shadow-sm">
          <div className="relative aspect-video overflow-hidden bg-gray-950">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              controls
              className={`h-full w-full object-contain ${
                streamConnected ? "block" : "hidden"
              }`}
            />
            <audio ref={audioRef} autoPlay />

            {!streamConnected &&
              (thumbnailUrl ? (
                <img
                  src={thumbnailUrl}
                  alt={broadcast.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#681d28] to-gray-950 text-white">
                  <Radio className="h-16 w-16 text-[#f4d58a]" />
                  <p className="text-sm text-gray-200">
                    Waiting for live broadcast to start...
                  </p>
                </div>
              ))}

            <div className="absolute left-4 top-4 flex items-center gap-2">
              {streamConnected || status === "LIVE" ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white shadow">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                  LIVE NOW
                </span>
              ) : status === "SCHEDULED" ? (
                <span className="rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white shadow">
                  UPCOMING
                </span>
              ) : (
                <span className="rounded-full bg-gray-700 px-3.5 py-1.5 text-xs font-bold text-white shadow">
                  OFFLINE
                </span>
              )}

              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                <Users className="h-3.5 w-3.5" />
                {viewerCount} watching
              </span>
            </div>
          </div>

          <div className="space-y-5 p-5 sm:p-8">
            <div>
              <h1 className="text-2xl font-bold text-[#641b25] sm:text-3xl">
                {broadcast.title}
              </h1>
              {broadcast.description && (
                <p className="mt-3 whitespace-pre-wrap leading-7 text-gray-600">
                  {broadcast.description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-5 text-sm text-gray-600">
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-[#a36b16]" />
                {formattedDate}
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock3 className="h-4 w-4 text-[#a36b16]" />
                {formattedTime}
              </span>
            </div>

            {status === "SCHEDULED" && !streamConnected && (
              <div className="rounded-xl border border-[#f2e7d0] bg-[#fffaf0] p-4 sm:p-5">
                <p className="mb-3 text-center text-xs font-bold uppercase tracking-wider text-[#9b7130]">
                  Broadcast starts in
                </p>
                <div className="mx-auto grid max-w-md grid-cols-4 gap-2 sm:gap-3">
                  {[
                    { label: "Days", value: countdown.days },
                    { label: "Hours", value: countdown.hours },
                    { label: "Minutes", value: countdown.minutes },
                    { label: "Seconds", value: countdown.seconds },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl bg-white p-2.5 text-center shadow-sm sm:p-3"
                    >
                      <div className="text-xl font-bold tabular-nums text-[#681d28] sm:text-2xl">
                        {String(item.value).padStart(2, "0")}
                      </div>
                      <div className="text-[10px] font-medium text-gray-500 sm:text-xs">
                        {item.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}