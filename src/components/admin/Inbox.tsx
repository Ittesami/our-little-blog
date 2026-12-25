"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { format, isToday, isYesterday } from "date-fns";
import { asMp3 } from "@/lib/audio";

interface LetterItem {
  id: string;
  text: string;
  audioUrl: string | null;
  seenAt: string | null;
  createdAt: string;
}

type View = "unseen" | "day";

function todayInputValue(): string {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

/** Local-day bounds for a YYYY-MM-DD value, so "per day" follows the reader's own clock, not UTC. */
function dayBounds(value: string): { from: string; to: string } {
  const [y, m, d] = value.split("-").map(Number);
  const start = new Date(y, m - 1, d);
  const end = new Date(y, m - 1, d + 1);
  return { from: start.toISOString(), to: end.toISOString() };
}

function dayLabel(iso: string): string {
  const date = new Date(iso);
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, "EEEE, MMM d");
}

function groupByDay(letters: LetterItem[]): { key: string; label: string; items: LetterItem[] }[] {
  const groups: { key: string; label: string; items: LetterItem[] }[] = [];
  for (const letter of letters) {
    const key = format(new Date(letter.createdAt), "yyyy-MM-dd");
    const last = groups[groups.length - 1];
    if (last && last.key === key) {
      last.items.push(letter);
    } else {
      groups.push({ key, label: dayLabel(letter.createdAt), items: [letter] });
    }
  }
  return groups;
}

export default function Inbox({ initialUnseenCount }: { initialUnseenCount: number }) {
  // Refreshing the server data keeps the unseen badge on the admin tab in step.
  const router = useRouter();
  const [view, setView] = useState<View>("unseen");
  const [day, setDay] = useState(todayInputValue());
  const [letters, setLetters] = useState<LetterItem[]>([]);
  const [unseenCount, setUnseenCount] = useState(initialUnseenCount);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Bump to re-fetch the current list (after "mark all as seen" or a failed update).
  const [reloadKey, setReloadKey] = useState(0);
  const reload = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const url =
          view === "unseen"
            ? "/api/letters?filter=unseen"
            : `/api/letters?${new URLSearchParams(dayBounds(day))}`;
        const res = await fetch(url);
        const data = await res.json().catch(() => null);
        if (!res.ok) throw new Error(data?.error ?? "Couldn't load notes.");
        if (cancelled) return;
        setLetters(data.letters as LetterItem[]);
        setUnseenCount(data.unseenCount);
        setError(null);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Couldn't load notes.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [view, day, reloadKey]);

  function changeView(next: View) {
    if (next === view) return;
    setLoading(true);
    setLetters([]);
    setView(next);
  }

  function changeDay(next: string) {
    if (!next || next === day) return;
    setLoading(true);
    setLetters([]);
    setDay(next);
  }

  async function setSeen(id: string, seen: boolean) {
    // Update the screen straight away, put it back if the server says no.
    const before = letters;
    setLetters((prev) =>
      view === "unseen" && seen
        ? prev.filter((l) => l.id !== id)
        : prev.map((l) => (l.id === id ? { ...l, seenAt: seen ? new Date().toISOString() : null } : l))
    );
    setUnseenCount((c) => Math.max(0, c + (seen ? -1 : 1)));
    try {
      const res = await fetch(`/api/letters/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seen }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error();
      setUnseenCount(data.unseenCount);
      router.refresh();
    } catch {
      setLetters(before);
      reload();
      setError("Couldn't update that note. Please try again.");
    }
  }

  async function markAllSeen() {
    const res = await fetch("/api/letters", { method: "PATCH" });
    if (!res.ok) {
      setError("Couldn't mark the notes as seen. Please try again.");
      return;
    }
    reload();
    router.refresh();
  }

  async function remove(id: string) {
    if (!confirm("Delete this note? This cannot be undone.")) return;
    const res = await fetch(`/api/letters/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Couldn't delete that note.");
      return;
    }
    setLetters((prev) => prev.filter((l) => l.id !== id));
    const data = await res.json().catch(() => null);
    if (data) setUnseenCount(data.unseenCount);
    router.refresh();
  }

  const tabClass = (active: boolean) =>
    `flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 text-sm transition active:scale-[0.97] ${
      active ? "bg-pink-deep text-white" : "text-muted"
    }`;

  const groups = groupByDay(letters);

  return (
    <div className="mt-4">
      <div className="flex gap-1 rounded-full border border-border bg-surface p-1" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={view === "unseen"}
          onClick={() => changeView("unseen")}
          className={tabClass(view === "unseen")}
        >
          Unseen
          {unseenCount > 0 && (
            <span
              className={`rounded-full px-2 text-xs font-semibold ${
                view === "unseen" ? "bg-white/25 text-white" : "bg-pink-deep text-white"
              }`}
            >
              {unseenCount}
            </span>
          )}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "day"}
          onClick={() => changeView("day")}
          className={tabClass(view === "day")}
        >
          By day
        </button>
      </div>

      {view === "day" && (
        <div className="mt-3 flex items-center gap-2">
          <label htmlFor="inbox-day" className="shrink-0 text-sm text-muted">
            Day
          </label>
          <input
            id="inbox-day"
            type="date"
            value={day}
            max={todayInputValue()}
            onChange={(e) => changeDay(e.target.value)}
            className="min-w-0 flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm outline-none focus:border-pink-dark"
          />
        </div>
      )}

      {view === "unseen" && unseenCount > 0 && !loading && (
        <button
          type="button"
          onClick={markAllSeen}
          className="mt-3 flex min-h-11 items-center rounded-full border border-border px-4 text-sm text-muted transition active:scale-[0.97]"
        >
          Mark all as seen
        </button>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mt-4 space-y-5">
        {loading && letters.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">Loading...</p>
        ) : groups.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">
            {view === "unseen"
              ? "All caught up. No unseen notes ♡"
              : `No notes on ${format(new Date(`${day}T00:00:00`), "MMM d, yyyy")}.`}
          </p>
        ) : (
          groups.map((group) => (
            <section key={group.key}>
              {/* The day view is already a single day, so the heading would just repeat the date picker. */}
              {view === "unseen" && (
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">
                  {group.label}
                </h3>
              )}
              <ul className="space-y-3">
                {group.items.map((letter) => {
                  const unseen = letter.seenAt === null;
                  return (
                    <li
                      key={letter.id}
                      className={`rounded-2xl border bg-surface p-4 ${
                        unseen ? "border-pink-dark" : "border-border"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-muted">
                        <span>{format(new Date(letter.createdAt), "h:mm a")}</span>
                        {unseen ? (
                          <span className="rounded-full bg-pink-deep px-2 py-0.5 font-semibold text-white">
                            New
                          </span>
                        ) : (
                          <span>Seen</span>
                        )}
                      </div>
                      <p
                        className={`mt-2 whitespace-pre-wrap break-words text-base leading-relaxed ${
                          unseen ? "" : "text-foreground/80"
                        }`}
                      >
                        {letter.text}
                      </p>
                      {letter.audioUrl && (
                        <audio controls preload="none" src={asMp3(letter.audioUrl)} className="mt-2 w-full" />
                      )}
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setSeen(letter.id, unseen)}
                          className="flex min-h-11 items-center rounded-full border border-border px-4 text-sm text-pink-deep transition active:scale-[0.97]"
                        >
                          {unseen ? "Mark as seen" : "Mark as unseen"}
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(letter.id)}
                          className="flex min-h-11 items-center rounded-full px-3 text-xs text-muted transition hover:text-red-600 active:scale-[0.97]"
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
