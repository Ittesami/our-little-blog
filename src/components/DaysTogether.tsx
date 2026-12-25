"use client";

import { useSyncExternalStore } from "react";
import { ANNIVERSARY, REUNION } from "@/lib/constants";
import { useToday } from "@/lib/client";
import { daysBetween, nextAnniversary } from "@/lib/together";

const DAY_MS = 24 * 60 * 60 * 1000;

function everySecond(onTick: () => void) {
  const timer = window.setInterval(onTick, 1000);
  return () => window.clearInterval(timer);
}

/** The current time, to the second. `null` while rendering on the server. */
function useNow(): number | null {
  return useSyncExternalStore<number | null>(
    everySecond,
    () => Math.floor(Date.now() / 1000) * 1000,
    () => null
  );
}

function timeIn(timeZone: string, at: number): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(at);
}

function Countdown({ target, now }: { target: number; now: number }) {
  const left = Math.max(0, Math.floor((target - now) / 1000));
  const parts = [
    { label: "days", value: Math.floor(left / 86400) },
    { label: "hours", value: Math.floor(left / 3600) % 24 },
    { label: "mins", value: Math.floor(left / 60) % 60 },
    { label: "secs", value: left % 60 },
  ];

  return (
    <div className="mt-2 rounded-3xl border border-border bg-surface p-3 shadow-sm sm:mt-4 sm:p-4">
      <p className="font-heading text-xl leading-tight text-pink-deep sm:text-2xl">Until we are together again</p>
      <div className="mt-1.5 grid grid-cols-4 gap-1.5 sm:gap-2">
        {parts.map((part) => (
          <div key={part.label} className="rounded-2xl bg-cream py-1 sm:py-2">
            <p className="text-xl font-semibold tabular-nums sm:text-2xl">{part.value}</p>
            <p className="text-[11px] text-muted">{part.label}</p>
          </div>
        ))}
      </div>
      <dl className="mt-2 grid grid-cols-2 gap-2 text-xs sm:text-sm">
        <div>
          <dt className="text-[11px] text-muted">UK time</dt>
          <dd>{timeIn("Europe/London", target)}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted">Bangladesh time</dt>
          <dd>{timeIn("Asia/Dhaka", target)}</dd>
        </div>
      </dl>
    </div>
  );
}

export default function DaysTogether() {
  const today = useToday();
  const now = useNow();
  // Keep the space while the browser works out the time, so nothing jumps much.
  if (!today || now === null) return <div className="mb-6 h-[5.25rem]" aria-hidden="true" />;

  const days = daysBetween(ANNIVERSARY, today);
  const reunion = REUNION ? Date.parse(REUNION) : null;
  const waiting = reunion !== null && now < reunion;
  const justBack = reunion !== null && !waiting && now - reunion < DAY_MS;

  const toGo = daysBetween(today, nextAnniversary(ANNIVERSARY, today));
  const sameDay = today.slice(8) === ANNIVERSARY.slice(8);
  const anniversaryLine =
    toGo === 0
      ? "Happy anniversary ♡"
      : sameDay
        ? `Happy monthiversary ♡ ${toGo} days to our anniversary`
        : `${toGo} ${toGo === 1 ? "day" : "days"} to our anniversary`;

  return (
    <section className="mb-3 text-center sm:mb-6">
      <p className="font-heading text-4xl leading-none text-pink-dark sm:text-5xl">
        {days} {days === 1 ? "day" : "days"} of us
      </p>
      {waiting ? (
        <Countdown target={reunion} now={now} />
      ) : (
        <p className="mt-2 text-sm text-muted">{justBack ? "Welcome back ♡" : anniversaryLine}</p>
      )}
    </section>
  );
}