
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock3,
  Play,
  Radio,
} from "lucide-react";

interface LiveBroadcastCardProps {
  title: string;
  description?: string | null;
  thumbnail?: string;
  startTime: string;
  endTime: string;
  onWatch: () => void;
}

interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getCountdown(
  targetTime: number,
  currentTime: number
): Countdown {
  const difference = Math.max(
    0,
    targetTime - currentTime
  );

  return {
    days: Math.floor(difference / 86400000),
    hours: Math.floor(
      (difference % 86400000) / 3600000
    ),
    minutes: Math.floor(
      (difference % 3600000) / 60000
    ),
    seconds: Math.floor(
      (difference % 60000) / 1000
    ),
  };
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(date: string): string {
  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function LiveBroadcastCard({
  title,
  description,
  thumbnail,
  startTime,
  endTime,
  onWatch,
}: LiveBroadcastCardProps) {
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Update countdown and status every second.
  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();

  const validTimes =
    Number.isFinite(start) &&
    Number.isFinite(end) &&
    end > start;

  const isScheduled =
    validTimes && currentTime < start;

  const isLive =
    validTimes &&
    currentTime >= start &&
    currentTime < end;

  const isEnded =
    !validTimes || currentTime >= end;

  const countdown = getCountdown(start, currentTime);

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden bg-gray-900">
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange-900 to-gray-950">
            <Radio className="h-16 w-16 text-white/70" />
          </div>
        )}

        {/* Broadcast status */}
        <div className="absolute left-3 top-3">
          {isLive && (
            <span className="inline-flex items-center gap-2 rounded-full bg-red-600 px-3 py-1.5 text-xs font-bold text-white shadow">
              <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
              LIVE NOW
            </span>
          )}

          {isScheduled && (
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-3 py-1.5 text-xs font-bold text-white shadow">
              <CalendarDays className="h-3.5 w-3.5" />
              UPCOMING
            </span>
          )}
        </div>
      </div>

      {/* Broadcast information */}
      <div className="space-y-3 p-4">
        <h3 className="line-clamp-2 text-lg font-bold text-gray-900">
          {title}
        </h3>

        {description && (
          <p className="line-clamp-2 text-sm leading-6 text-gray-600">
            {description}
          </p>
        )}

        {/* Date and time */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-500">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4" />
            {formatDate(startTime)}
          </span>

          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="h-4 w-4" />
            {formatTime(startTime)}
          </span>
        </div>

        {/* Countdown */}
        {isScheduled && (
          <div className="rounded-xl border border-orange-100 bg-orange-50 p-3">
            <p className="mb-3 text-center text-xs font-bold uppercase tracking-wider text-orange-800">
              Broadcast starts in
            </p>

            <div className="grid grid-cols-4 gap-2">
              {[
                {
                  label: "Days",
                  value: countdown.days,
                },
                {
                  label: "Hours",
                  value: countdown.hours,
                },
                {
                  label: "Minutes",
                  value: countdown.minutes,
                },
                {
                  label: "Seconds",
                  value: countdown.seconds,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg bg-white p-2 text-center shadow-sm"
                >
                  <div className="text-lg font-bold tabular-nums text-[#681d28]">
                    {String(item.value).padStart(2, "0")}
                  </div>

                  <div className="text-[10px] font-medium text-gray-500">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-3 text-center text-xs text-orange-700">
              Swamiye Saranam Ayyappa 🙏
            </p>
          </div>
        )}

        {/* Live message */}
        {isLive && (
          <div className="rounded-xl border border-red-100 bg-red-50 p-3 text-center">
            <div className="flex items-center justify-center gap-2 text-sm font-bold text-red-700">
              <span className="h-2 w-2 animate-pulse rounded-full bg-red-600" />
              The broadcast is LIVE now!
            </div>

            <p className="mt-1 text-xs text-red-600">
              Join the temple live broadcast.
            </p>
          </div>
        )}

        {/* Watch button */}
        <button
          type="button"
          onClick={onWatch}
          disabled={isEnded}
          className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
            isLive
              ? "bg-red-600 text-white hover:bg-red-700"
              : isScheduled
                ? "bg-orange-600 text-white hover:bg-orange-700"
                : "cursor-not-allowed bg-gray-200 text-gray-500"
          }`}
        >
          <Play className="h-4 w-4 fill-current" />

          {isLive
            ? "Watch Live"
            : isScheduled
              ? "View Live Details"
              : "Broadcast Ended"}
        </button>
      </div>
    </article>
  );
}
