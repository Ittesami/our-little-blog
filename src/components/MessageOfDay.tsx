import { format } from "date-fns";

interface MessageData {
  text: string;
  date: string;
}

export default function MessageOfDay({ message }: { message: MessageData | null }) {
  if (!message) return null;

  return (
    <div className="mb-8 rounded-3xl border border-border bg-surface p-5 shadow-sm sm:mb-10 sm:p-6">
      <p className="font-heading text-2xl text-pink-dark">A little note ♡</p>
      <p className="mt-2 whitespace-pre-wrap break-words text-base leading-relaxed sm:text-lg">
        {message.text}
      </p>
      <p className="mt-3 text-xs text-muted">{format(new Date(message.date), "EEEE, MMMM d, yyyy")}</p>
    </div>
  );
}
