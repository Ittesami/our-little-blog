"use client";

import { format } from "date-fns";
import { useStoredValue } from "@/lib/client";
import { asMp3 } from "@/lib/audio";

export interface MessageData {
  id: string;
  text: string;
  audioUrl: string | null;
  date: string;
}

/** The day's note arrives sealed. Once opened on this device it stays open. */
export default function MessageOfDay({ message }: { message: MessageData | null }) {
  if (!message) return null;
  return <Envelope key={message.id} message={message} />;
}

function Envelope({ message }: { message: MessageData }) {
  const [opened, setOpened] = useStoredValue(`opened-note-${message.id}`);
  const date = format(new Date(message.date), "EEEE, MMMM d, yyyy");

  if (opened !== "1") {
    return (
      <button
        type="button"
        onClick={() => setOpened("1")}
        className="envelope group mb-6 block w-full rounded-3xl border border-border bg-surface px-5 pb-5 pt-5 text-center shadow-sm transition-transform duration-150 active:scale-[0.98] sm:mb-10"
      >
        <span className="envelope-icon block text-5xl sm:text-6xl" aria-hidden="true">
          💌
        </span>
        <span className="mt-2 block font-heading text-3xl text-pink-dark">A little note for you</span>
        <span className="mt-1 block text-sm text-muted">Tap to open</span>
        <span className="mt-2 block text-xs text-muted">{date}</span>
      </button>
    );
  }

  return (
    <div className="note-open mb-8 rounded-3xl border border-border bg-surface p-5 shadow-sm sm:mb-10 sm:p-6">
      <p className="font-heading text-2xl text-pink-dark">A little note ♡</p>
      {message.text && (
        <p className="mt-2 whitespace-pre-wrap break-words text-base leading-relaxed sm:text-lg">
          {message.text}
        </p>
      )}
      {message.audioUrl && (
        <audio controls preload="none" src={asMp3(message.audioUrl)} className="mt-3 w-full">
          Your browser cannot play this voice note.
        </audio>
      )}
      <p className="mt-3 text-xs text-muted">{date}</p>
    </div>
  );
}