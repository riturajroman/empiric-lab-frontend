"use client";

import { useSyncExternalStore } from "react";

function subscribe(onStoreChange: () => void) {
  const id = window.setInterval(onStoreChange, 1000);
  return () => window.clearInterval(id);
}

function useNow(enabled: boolean) {
  return useSyncExternalStore(
    enabled ? subscribe : () => () => {},
    () => Date.now(),
    () => 0,
  );
}

function useHasMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function pad(n: number) {
  return String(Math.max(0, n)).padStart(2, "0");
}

function getParts(startsAt: string, now: number) {
  const target = new Date(startsAt).getTime();
  if (Number.isNaN(target)) {
    return { ended: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const diff = Math.max(0, target - now);
  const ended = diff <= 0;
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { ended, days, hours, minutes, seconds };
}

export default function WebinarCountdown({
  startsAt,
  dateLabel,
}: {
  startsAt: string;
  dateLabel: string;
}) {
  const mounted = useHasMounted();
  const now = useNow(mounted);
  const parts = mounted
    ? getParts(startsAt, now)
    : { ended: false, days: 0, hours: 0, minutes: 0, seconds: 0 };

  const units = [
    { label: "Days", value: pad(parts.days) },
    { label: "Hours", value: pad(parts.hours) },
    { label: "Mins", value: pad(parts.minutes) },
    { label: "Secs", value: pad(parts.seconds) },
  ];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/60 bg-white/75 p-4 shadow-[0_14px_40px_rgba(15,23,42,0.08)] backdrop-blur-md sm:p-5">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(135deg, rgba(29,89,171,0.08) 0%, transparent 45%, rgba(234,78,26,0.07) 100%)",
        }}
      />

      <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-bold tracking-[0.16em] text-secondary-700 uppercase">
            {mounted && parts.ended ? "Session status" : "Starts in"}
          </p>
          <p className="mt-1 font-heading text-sm font-bold text-[#0B1B33] sm:text-base">
            {mounted && parts.ended
              ? "This webinar is live or has started"
              : `Countdown to ${dateLabel}`}
          </p>
        </div>

        {mounted && parts.ended ? (
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#16A34A]/12 px-3.5 py-2 text-sm font-bold text-[#15803D]">
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-[#22C55E] opacity-75" />
              <span className="relative size-2 rounded-full bg-[#16A34A]" />
            </span>
            Live / Started
          </span>
        ) : (
          <div
            className={`flex items-stretch gap-1.5 sm:gap-2 ${mounted ? "" : "opacity-60"}`}
            role="timer"
            aria-live="polite"
            aria-label={
              mounted
                ? `Starts in ${parts.days} days, ${parts.hours} hours, ${parts.minutes} minutes, and ${parts.seconds} seconds`
                : `Countdown to ${dateLabel}`
            }
          >
            {units.map((unit, index) => (
              <div key={unit.label} className="flex items-center gap-1.5 sm:gap-2">
                <div className="min-w-[3.1rem] rounded-xl border border-[#D7E4F4] bg-white px-2 py-2 text-center shadow-[0_6px_16px_rgba(15,23,42,0.05)] sm:min-w-14 sm:px-2.5 sm:py-2.5">
                  <p className="font-heading text-xl leading-none font-bold tracking-tight text-[#00438E] tabular-nums sm:text-2xl">
                    {unit.value}
                  </p>
                  <p className="mt-1 text-[9px] font-bold tracking-[0.12em] text-[#94A3B8] uppercase sm:text-[10px]">
                    {unit.label}
                  </p>
                </div>
                {index < units.length - 1 ? (
                  <span
                    aria-hidden
                    className="pb-3 text-base font-bold text-[#CBD5E1] sm:text-lg"
                  >
                    :
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
