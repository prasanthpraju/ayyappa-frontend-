import { useEffect, useState } from "react";

import {
  LiveKitRoom,
  VideoTrack,
  useTracks,
  useParticipants,
  useRoomContext,
  RoomAudioRenderer,
  type TrackReference,
} from "@livekit/components-react";

import { Track } from "livekit-client";

import {
  Users,
  Mic,
  MicOff,
  Video,
  VideoOff,
  X,
  Loader2,
  Camera,
  Radio,
  AlertCircle,
} from "lucide-react";

import "@livekit/components-styles";

interface AdminLiveStudioProps {
  token: string;
  serverUrl: string;
  title: string;
  onEndLive: () => Promise<void>;
  isEnding?: boolean;
}

function StudioContent({
  title,
  onEndLive,
  isEnding,
}: {
  title: string;
  onEndLive: () => Promise<void>;
  isEnding: boolean;
}) {
  const room = useRoomContext();
  const participants = useParticipants();

  const tracks = useTracks([
    {
      source: Track.Source.Camera,
      withPlaceholder: false,
    },
  ]);

  const cameraTrack: TrackReference | undefined = tracks.find(
    (track): track is TrackReference =>
      track.participant.isLocal &&
      "publication" in track &&
      track.publication !== undefined
  );

  const [cameraOn, setCameraOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [error, setError] = useState("");
  const [ending, setEnding] = useState(false);

  // Synchronize media states with LiveKit.
  useEffect(() => {
    setCameraOn(room.localParticipant.isCameraEnabled);
    setMicOn(room.localParticipant.isMicrophoneEnabled);
  }, [room]);

  const toggleCamera = async () => {
    try {
      setError("");

      const enabled = !room.localParticipant.isCameraEnabled;

      await room.localParticipant.setCameraEnabled(enabled);

      setCameraOn(enabled);
    } catch (error) {
      console.error("Camera error:", error);
      setError("Unable to change camera. Check camera permissions.");
    }
  };

  const toggleMic = async () => {
    try {
      setError("");

      const enabled = !room.localParticipant.isMicrophoneEnabled;

      await room.localParticipant.setMicrophoneEnabled(enabled);

      setMicOn(enabled);
    } catch (error) {
      console.error("Microphone error:", error);
      setError("Unable to change microphone. Check microphone permissions.");
    }
  };

  const handleEndLive = async () => {
    if (ending || isEnding) return;

    try {
      setEnding(true);
      setError("");

      await onEndLive();
    } catch (error) {
      console.error("Unable to end live:", error);
      setError("Unable to end the live broadcast. Please try again.");
      setEnding(false);
    }
  };

  const viewerCount = Math.max(0, participants.length - 1);

  return (
    <div className="relative h-full w-full overflow-hidden bg-black text-white">
      {/* ADMIN CAMERA */}

      {cameraTrack ? (
        <VideoTrack
          trackRef={cameraTrack}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gray-950">
          <Camera size={50} className="text-gray-500" />

          <p className="text-sm text-gray-300">Camera is turned off</p>
        </div>
      )}

      {/* VIDEO OVERLAY */}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/70" />

      {/* TOP HEADER */}

      <div className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between gap-3 p-4">
        <div className="flex min-w-0 items-center gap-3 rounded-full bg-black/40 px-3 py-2 backdrop-blur-md">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-500">
            <Radio size={19} />
          </div>

          <div className="min-w-0">
            <p className="max-w-[160px] truncate text-sm font-bold">{title}</p>

            <p className="text-[10px] text-gray-200">Temple Live Broadcast</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="flex items-center gap-2 rounded-full bg-red-600 px-3 py-2 text-xs font-bold">
            <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
            LIVE
          </div>

          <div className="flex items-center gap-2 rounded-full bg-black/40 px-3 py-2 text-xs backdrop-blur-md">
            <Users size={15} />
            {viewerCount}
          </div>
        </div>
      </div>

      {/* ERROR */}

      {error && (
        <div className="absolute left-4 right-4 top-20 z-30 flex items-center gap-2 rounded-xl bg-red-600 p-3 text-sm">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* BOTTOM CONTROLS */}

      <div className="absolute bottom-0 left-0 right-0 z-20 p-5 sm:p-8">
        <div className="mx-auto flex max-w-md items-center justify-center gap-5">
          {/* MICROPHONE */}

          <button
            type="button"
            onClick={toggleMic}
            disabled={ending || isEnding}
            aria-label={micOn ? "Mute microphone" : "Enable microphone"}
            className={`flex h-14 w-14 items-center justify-center rounded-full backdrop-blur-md disabled:opacity-50 ${
              micOn ? "bg-white/20" : "bg-red-600"
            }`}
          >
            {micOn ? <Mic size={23} /> : <MicOff size={23} />}
          </button>

          {/* CAMERA */}

          <button
            type="button"
            onClick={toggleCamera}
            disabled={ending || isEnding}
            aria-label={cameraOn ? "Turn off camera" : "Turn on camera"}
            className={`flex h-14 w-14 items-center justify-center rounded-full backdrop-blur-md disabled:opacity-50 ${
              cameraOn ? "bg-white/20" : "bg-red-600"
            }`}
          >
            {cameraOn ? <Video size={23} /> : <VideoOff size={23} />}
          </button>

          {/* END LIVE */}

          <button
            type="button"
            onClick={handleEndLive}
            disabled={ending || isEnding}
            className="flex h-14 items-center justify-center gap-2 rounded-full bg-red-600 px-6 font-bold shadow-lg hover:bg-red-700 disabled:opacity-50"
          >
            {ending || isEnding ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <X size={20} />
            )}

            {ending || isEnding ? "Ending..." : "End Live"}
          </button>
        </div>

        <p className="mt-4 text-center text-xs text-white/70">
          You are broadcasting live to temple visitors.
        </p>
      </div>

      <RoomAudioRenderer />
    </div>
  );
}

export default function AdminLiveStudio({
  token,
  serverUrl,
  title,
  onEndLive,
  isEnding = false,
}: AdminLiveStudioProps) {
  const [connectionError, setConnectionError] = useState("");

  return (
    <div className="fixed inset-0 z-[200] bg-black">
      <LiveKitRoom
        token={token}
        serverUrl={serverUrl}
        connect={true}
        video={true}
        audio={true}
        onError={(error) => {
          console.error("LiveKit admin error:", error);
          setConnectionError(error.message);
        }}
        onMediaDeviceFailure={(failure) => {
          setConnectionError(`Camera or microphone error: ${failure}`);
        }}
        className="h-full w-full"
      >
        <StudioContent
          title={title}
          onEndLive={onEndLive}
          isEnding={isEnding}
        />
      </LiveKitRoom>

      {connectionError && (
        <div className="fixed bottom-28 left-1/2 z-[250] flex w-[90%] max-w-md -translate-x-1/2 items-center gap-3 rounded-xl bg-red-600 px-5 py-3 text-sm text-white">
          <AlertCircle size={20} />
          {connectionError}
        </div>
      )}
    </div>
  );
}
