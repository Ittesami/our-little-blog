"use client";

import { useRef, useState, FormEvent } from "react";

const MAX_LENGTH = 2000;

/**
 * A floating "write me a note" button that opens a bottom sheet on phones and a centred card on larger screens.
 * Uses the native <dialog> element, so focus trapping, Escape-to-close and the backdrop come for free.
 */
export default function SendNote() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function open() {
    setSent(false);
    setError(null);
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!text.trim()) {
      setError("Write something first ♡");
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/letters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error ?? "Couldn't send that. Please try again.");
      setText("");
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't send that. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="fab fixed right-4 z-20 flex min-h-12 items-center gap-2 rounded-full bg-pink-deep px-5 text-sm font-medium text-white shadow-lg shadow-pink-dark/30 transition-transform duration-150 active:scale-[0.97]"
      >
        <span aria-hidden="true">✎</span>
        Write me a note
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="send-note-title"
        className="sheet"
        onClick={(e) => {
          // A click on the backdrop lands on the <dialog> element itself.
          if (e.target === e.currentTarget) close();
        }}
      >
        {sent ? (
          <div className="flex flex-col items-center px-6 pb-8 pt-10 text-center">
            <span className="text-5xl" aria-hidden="true">
              💌
            </span>
            <h2 id="send-note-title" className="mt-3 font-heading text-4xl text-pink-deep">
              Sent ♡
            </h2>
            <p className="mt-1 text-sm text-muted">Your note is waiting for me.</p>
            <div className="mt-6 flex w-full flex-col gap-2 sm:flex-row-reverse">
              <button
                type="button"
                onClick={close}
                className="min-h-12 flex-1 rounded-full bg-pink-deep px-5 text-sm font-medium text-white transition active:scale-[0.97]"
              >
                Done
              </button>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="min-h-12 flex-1 rounded-full border border-border px-5 text-sm text-muted transition active:scale-[0.97]"
              >
                Write another
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="px-5 pb-6 pt-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="send-note-title" className="font-heading text-3xl text-pink-deep">
                  Write me a note
                </h2>
                <p className="text-xs text-muted">It will be waiting for me.</p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="-mr-2 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg text-muted transition active:scale-[0.95]"
              >
                ✕
              </button>
            </div>

            <label htmlFor="note-text" className="sr-only">
              Your note
            </label>
            <textarea
              id="note-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Say something sweet..."
              maxLength={MAX_LENGTH}
              rows={6}
              className="mt-4 w-full resize-none rounded-2xl border border-border bg-background px-4 py-3 text-base leading-relaxed outline-none focus:border-pink-dark"
            />
            <div className="mt-1 flex items-center justify-between text-xs text-muted">
              <span role="alert" className="text-red-600">
                {error}
              </span>
              {text.length > MAX_LENGTH - 300 && (
                <span>
                  {text.length} / {MAX_LENGTH}
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={sending}
              className="mt-4 min-h-12 w-full rounded-full bg-pink-deep px-5 text-sm font-medium text-white transition active:scale-[0.97] disabled:opacity-50"
            >
              {sending ? "Sending..." : "Send note"}
            </button>
          </form>
        )}
      </dialog>
    </>
  );
}
