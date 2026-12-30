import { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  CameraOff,
  Mic,
  MicOff,
  Radio,
  RefreshCw,
  Users,
  Square,
  ArrowLeft,
} from "lucide-react";
import {
  Room,
  RoomEvent,
  createLocalTracks,
  type LocalTrack,
  type LocalVideoTrack,
  type LocalAudioTrack,
} from "livekit-client";

import {
  getLiveBroadcast,
  getLiveKitToken,
  type LiveBroadcast,
} from "../services/liveApi";

function getDocumentIdFromHash(): string {
  const hash = window.location.hash || "";
  const match = hash.match(/#community\/broadcast\/([^/?#]+)/i);
  return match ? decodeURIComponent(match[1]) : "";
}

export default function LiveBroadcasterPage() {
  const [documentId, setDocumentId] = useState(getDocumentIdFromHash);
  const [broadcast, setBroadcast] = useState<LiveBroadcast | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isLive, setIsLive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [viewerCount, setViewerCount] = useState(0);
  const [micEnabled, setMicEnabled] = useState(true);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [facingMode, setFacingMode] = useState<"user" | "environment">(
    "environment",
  );

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const roomRef = useRef<Room | null>(null);
  const tracksRef = useRef<LocalTrack[]>([]);

  useEffect(() => {
    const onHash = () => setDocumentId(getDocumentIdFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!documentId) {
        setError("Invalid broadcast link.");
        setLoading(false);
        return;
      }
      try {
        const result = await getLiveBroadcast(documentId);
        if (!active) return;
        if (!result) {
          setError("Broadcast not found or not published.");
        } else {
          setBroadcast(result);
        }
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load broadcast.",
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [documentId]);

  const stopBroadcast = useCallback(() => {
    tracksRef.current.forEach((track) => {
      track.stop();
    });
    tracksRef.current = [];

    if (roomRef.current) {
      roomRef.current.disconnect();
      roomRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setIsLive(false);
    setViewerCount(0);
  }, []);

  useEffect(() => {
    return () => stopBroadcast();
  }, [stopBroadcast]);

  const startBroadcast = async (selectedFacing: "user" | "environment") => {
    if (!documentId || isConnecting) return;

    try {
      setIsConnecting(true);
      setError("");

      const { token, url } = await getLiveKitToken(documentId, "host");

      const tracks = await createLocalTracks({
        audio: true,
        video: { facingMode: selectedFacing },
      });
      tracksRef.current = tracks;

      const videoTrack = tracks.find(
        (t): t is LocalVideoTrack => t.kind === "video",
      );
      if (videoTrack && videoRef.current) {
        videoTrack.attach(videoRef.current);
      }

      const room = new Room({ adaptiveStream: true, dynacast: true });
      roomRef.current = room;

      const updateCount = () => {
        setViewerCount(room.remoteParticipants.size);
      };

      room.on(RoomEvent.ParticipantConnected, updateCount);
      room.on(RoomEvent.ParticipantDisconnected, updateCount);
      room.on(RoomEvent.Disconnected, () => {
        setIsLive(false);
        setViewerCount(0);
      });

      await room.connect(url, token);

      for (const track of tracks) {
        await room.localParticipant.publishTrack(track);
      }

      setIsLive(true);
      updateCount();
    } catch (err) {
      stopBroadcast();
      setError(
        err instanceof Error
          ? err.message
          : "Unable to start camera broadcast. Please allow camera & mic permissions.",
      );
    } finally {
      setIsConnecting(false);
    }
  };

  const toggleMic = () => {
    const audioTrack = tracksRef.current.find(
      (t): t is LocalAudioTrack => t.kind === "audio",
    );
    if (!audioTrack) return;
    if (micEnabled) audioTrack.mute();
    else audioTrack.unmute();
    setMicEnabled(!micEnabled);
  };

  const toggleCamera = () => {
    const videoTrack = tracksRef.current.find(
      (t): t is LocalVideoTrack => t.kind === "video",
    );
    if (!videoTrack) return;
    if (cameraEnabled) videoTrack.mute();
    else videoTrack.unmute();
    setCameraEnabled(!cameraEnabled);
  };

  const switchCamera = async () => {
    const nextFacing = facingMode === "user" ? "environment" : "user";
    setFacingMode(nextFacing);
    if (isLive) {
      stopBroadcast();
      await startBroadcast(nextFacing);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf8f5] pt-16">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#681d28] border-t-transparent" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#121212] px-3 pb-10 pt-20 text-white">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              stopBroadcast();
              window.location.hash = "#community";
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-300 hover:text-white"
          >
            <ArrowLeft size={16} />
            Community
          </button>

          <div className="flex items-center gap-2">
            {isLive && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-1 text-xs font-bold">
                <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                LIVE
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
              <Users size={14} />
              {viewerCount}
            </span>
          </div>
        </div>

        <h1 className="text-lg font-bold text-[#f4d58a]">
          {broadcast?.title || "Admin Live Broadcaster"}
        </h1>

        {error && (
          <div className="rounded-xl border border-red-500/40 bg-red-950/60 p-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <div className="relative aspect-[9/16] max-h-[65vh] w-full overflow-hidden rounded-2xl bg-black sm:aspect-video">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="h-full w-full object-cover"
          />
          {!isLive && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70 text-center">
              <Radio size={40} className="text-[#f4d58a]" />
              <p className="px-4 text-sm text-gray-300">
                Tap <strong>Start Live</strong> to stream from your camera
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {!isLive ? (
            <button
              type="button"
              onClick={() => void startBroadcast(facingMode)}
              disabled={isConnecting}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-60"
            >
              <Radio size={18} />
              {isConnecting ? "Starting..." : "Start Live"}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={toggleMic}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                aria-label="Toggle microphone"
              >
                {micEnabled ? <Mic size={20} /> : <MicOff size={20} />}
              </button>

              <button
                type="button"
                onClick={toggleCamera}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                aria-label="Toggle camera"
              >
                {cameraEnabled ? <Camera size={20} /> : <CameraOff size={20} />}
              </button>

              <button
                type="button"
                onClick={() => void switchCamera()}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                aria-label="Switch camera"
              >
                <RefreshCw size={20} />
              </button>

              <button
                type="button"
                onClick={stopBroadcast}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700"
              >
                <Square size={16} className="fill-white" />
                Stop Live
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}