import { useState } from "react";

import {
  LiveKitRoom,
  VideoTrack,
  RoomAudioRenderer,
  useTracks,
  useParticipants,
  type TrackReference,
} from "@livekit/components-react";

import { Track } from "livekit-client";

import { Users, Loader2, AlertCircle, Volume2, Radio } from "lucide-react";

import "@livekit/components-styles";

interface ViewerRoomProps {
  token: string;
  serverUrl: string;
  title: string;
  onDisconnected?: () => void;
}

function ViewerContent({ title }: { title: string }) {
  const tracks = useTracks([
    {
      source: Track.Source.Camera,
      withPlaceholder: false,
    },
  ]);

  const participants = useParticipants();

  // Find the temple admin's remote camera.
  const adminTrack = tracks.find(
    (track): track is TrackReference =>
      !track.participant.isLocal && track.publication !== undefined,
  );

  // This includes the broadcaster and other connected visitors.
  const connectedCount = participants.length;

  return (
    <div className="fixed inset-0 overflow-hidden bg-black text-white">
      {/* TEMPLE LIVE VIDEO */}

      {adminTrack ? (
        <VideoTrack
          trackRef={adminTrack}
          className="absolute inset-0 h-full w-full object-contain sm:object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gray-950">
          <Loader2 size={42} className="animate-spin text-orange-500" />

          <div className="text-center">
            <h3 className="text-lg font-bold">Connecting to Temple Live</h3>

            <p className="mt-2 text-sm text-gray-400">
              Waiting for the temple broadcast video...
            </p>
          </div>
        </div>
      )}

      {/* VIDEO OVERLAY */}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/70" />

      {/* TOP HEADER */}

      <div className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between gap-3 p-4 sm:p-6">
        <div className="flex min-w-0 items-center gap-3 rounded-full bg-black/40 px-3 py-2 backdrop-blur-md">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-500">
            <Radio size={21} />
          </div>

          <div className="min-w-0">
            <h2 className="max-w-[150px] truncate text-sm font-bold sm:max-w-xs">
              {title}
            </h2>

            <p className="text-xs text-gray-300">Sri Ayyappa Kshetram</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="flex items-center gap-2 rounded-full bg-red-600 px-3 py-2 text-xs font-bold shadow-lg">
            <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
            LIVE
          </div>

          <div className="flex items-center gap-2 rounded-full bg-black/50 px-3 py-2 text-xs backdrop-blur-md">
            <Users size={16} />

            {connectedCount}
          </div>
        </div>
      </div>

      {/* BOTTOM INFORMATION */}

      <div className="absolute bottom-0 left-0 right-0 z-20 p-5 sm:p-7">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">You're watching Temple Live</p>

            <p className="mt-1 text-xs text-gray-300">
              Live from Sri Ayyappa Kshetram
            </p>
          </div>

          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-black/40 backdrop-blur-md">
            <Volume2 size={21} />
          </div>
        </div>
      </div>

      {/* REMOTE AUDIO */}

      <RoomAudioRenderer />
    </div>
  );
}

export default function ViewerRoom({
  token,
  serverUrl,
  title,
  onDisconnected,
}: ViewerRoomProps) {
  const [connectionError, setConnectionError] = useState("");

  return (
    <div className="fixed inset-0 z-[200] bg-black">
      <LiveKitRoom
        token={token}
        serverUrl={serverUrl}
        connect={true}
        video={false}
        audio={false}
        onDisconnected={onDisconnected}
        onError={(error: Error) => {
          console.error("Viewer LiveKit error:", error);
          setConnectionError(error.message);
        }}
        className="h-full w-full"
      >
        <ViewerContent title={title} />
      </LiveKitRoom>

      {/* CONNECTION ERROR */}

      {connectionError && (
        <div className="fixed bottom-20 left-1/2 z-[250] flex w-[90%] max-w-md -translate-x-1/2 items-center gap-3 rounded-xl bg-red-600 p-4 text-sm text-white shadow-xl">
          <AlertCircle size={20} />

          <span>{connectionError}</span>
        </div>
      )}
    </div>
  );
}
