"use client";

import { useRef, useState } from "react";

export interface SealedLetter {
  id: string;
  label: string;
  opened: boolean;
}

export default function OpenWhenList({ letters }: { letters: SealedLetter[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [openedIds, setOpenedIds] = useState(() => new Set(letters.filter((l) => l.opened).map((l) => l.id)));
  const [current, setCurrent] = useState<{ label: string; text: string } | null>(null);
  const [confirming, setConfirming] = useState<SealedLetter | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function reveal(letter: SealedLetter) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/open-when/${letter.id}/open`, { method: "POST" });
      if (!res.ok) throw new Error();
      setCurrent(await res.json());
      setConfirming(null);
      setOpenedIds((prev) => new Set(prev).add(letter.id));
    } catch {
      setError("Couldn't open it just now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function choose(letter: SealedLetter) {
    setError(null);
    setCurrent(null);
    dialogRef.current?.showModal();
    // A sealed letter asks first, so it isn't spent by accident.
    if (openedIds.has(letter.id)) {
      setConfirming(null);
      reveal(letter);
    } else {
      setConfirming(letter);
    }
  }

  const close = () => dialogRef.current?.close();

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {letters.map((letter) => {
          const opened = openedIds.has(letter.id);
          return (
            <li key={letter.id}>
              <button
                type="button"
                onClick={() => choose(letter)}
                className="flex aspect-square w-full flex-col items-center justify-center rounded-3xl border border-border bg-surface p-3 text-center shadow-sm transition-transform duration-150 active:scale-[0.97]"
              >
                <span className="text-4xl" aria-hidden="true">
                  {opened ? "📖" : "💌"}
                </span>
                <span className="mt-2 text-xs text-muted">Open when</span>
                <span className="line-clamp-3 break-words font-heading text-2xl leading-tight text-pink-deep">
                  {letter.label}
                </span>
                <span className="mt-1 text-[11px] text-muted">{opened ? "Opened" : "Sealed"}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label="Letter"
        className="sheet"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="px-5 pb-6 pt-5">
          {confirming && !current && (
            <div className="text-center">
              <p className="text-5xl" aria-hidden="true">
                💌
              </p>
              <h2 className="mt-2 font-heading text-3xl text-pink-deep">Open when {confirming.label}</h2>
              <p className="mt-1 text-sm text-muted">Is now that moment?</p>
              <div className="mt-5 flex flex-col gap-2 sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={() => reveal(confirming)}
                  disabled={loading}
                  className="min-h-12 flex-1 rounded-full bg-pink-deep px-5 text-sm font-medium text-white active:scale-[0.97] disabled:opacity-50"
                >
                  {loading ? "Opening..." : "Break the seal"}
                </button>
                <button
                  type="button"
                  onClick={close}
                  className="min-h-12 flex-1 rounded-full border border-border px-5 text-sm text-muted active:scale-[0.97]"
                >
                  Not yet
                </button>
              </div>
            </div>
          )}
          {!confirming && !current && loading && <p className="py-8 text-center text-sm text-muted">Opening...</p>}
          {current && (
            <div className="note-open">
              <h2 className="font-heading text-3xl text-pink-deep">Open when {current.label}</h2>
              <p className="mt-3 whitespace-pre-wrap break-words text-base leading-relaxed">{current.text}</p>
              <button
                type="button"
                onClick={close}
                className="mt-6 min-h-12 w-full rounded-full border border-border px-5 text-sm text-muted active:scale-[0.97]"
              >
                Close
              </button>
            </div>
          )}
          {error && (
            <p role="alert" className="mt-3 text-center text-sm text-red-600">
              {error}
            </p>
          )}
        </div>
      </dialog>
    </>
  );
}