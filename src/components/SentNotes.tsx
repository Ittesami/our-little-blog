"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";

export interface SentNote {
  id: string;
  preview: string;
  at: string;
}

export function parseSentNotes(raw: string | null): SentNote[] {
  try {
    const value = JSON.parse(raw ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

/** The notes sent from this device, each marked "Seen ♡" once read. */
export default function SentNotes({ notes }: { notes: SentNote[] }) {
  const [seen, setSeen] = useState<Record<string, boolean>>({});
  const ids = notes.map((n) => n.id).join(",");

  useEffect(() => {
    if (!ids) return;
    let cancelled = false;
    fetch(`/api/letters/status?ids=${ids}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setSeen(Object.fromEntries(data.statuses.map((s: { id: string; seen: boolean }) => [s.id, s.seen])));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [ids]);

  if (notes.length === 0) return null;

  return (
    <div className="mt-5 border-t border-border pt-4">
      <h3 className="text-xs font-medium text-muted">Your recent notes</h3>
      <ul className="mt-2 space-y-2">
        {notes.map((note) => (
          <li key={note.id} className="flex items-center justify-between gap-3 text-sm">
            <span className="min-w-0 truncate">{note.preview}</span>
            <span className="shrink-0 text-xs text-muted">
              {seen[note.id] ? (
                <span className="font-medium text-pink-deep">Seen ♡</span>
              ) : (
                `Sent ${format(new Date(note.at), "MMM d")}`
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}