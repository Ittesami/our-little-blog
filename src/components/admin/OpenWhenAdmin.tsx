"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";

export interface AdminLetter {
  id: string;
  label: string;
  text: string;
  openedAt: string | null;
}

const SUGGESTIONS = ["you miss me", "you are sad", "you cannot sleep", "you are proud of yourself"];

export default function OpenWhenAdmin({ letters }: { letters: AdminLetter[] }) {
  const router = useRouter();
  const [label, setLabel] = useState("");
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!label.trim() || !text.trim()) {
      setError("Add the moment and the letter.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/open-when", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label, text }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error ?? "Couldn't seal that letter.");
      setLabel("");
      setText("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't seal that letter.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this letter? This cannot be undone.")) return;
    const res = await fetch(`/api/open-when/${id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
    else setError("Couldn't delete it.");
  }

  const field =
    "mt-1 w-full border border-border bg-background px-4 py-2 text-sm outline-none focus:border-pink-dark";

  return (
    <div className="mt-4 space-y-3">
      <form onSubmit={save} className="space-y-3 rounded-2xl border border-border bg-surface p-4">
        <div>
          <label htmlFor="ow-label" className="text-xs text-muted">
            Open when...
          </label>
          <input
            id="ow-label"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            maxLength={80}
            list="ow-suggestions"
            placeholder="you miss me"
            className={`${field} rounded-full`}
          />
          <datalist id="ow-suggestions">
            {SUGGESTIONS.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </div>
        <div>
          <label htmlFor="ow-text" className="text-xs text-muted">
            Letter
          </label>
          <textarea
            id="ow-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            maxLength={4000}
            className={`${field} rounded-2xl`}
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={saving}
          className="min-h-11 w-full rounded-full bg-pink-deep px-5 text-sm font-medium text-white active:scale-[0.97] disabled:opacity-50 sm:w-auto"
        >
          {saving ? "Sealing..." : "Seal letter"}
        </button>
      </form>

      {letters.length > 0 && (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
          {letters.map((letter) => (
            <li key={letter.id} className="flex items-center justify-between gap-3 p-4">
              <details className="min-w-0 flex-1">
                <summary className="cursor-pointer">
                  <span className="font-medium">{letter.label}</span>
                  <span className="block text-xs text-muted">
                    {letter.openedAt ? `Opened ${format(new Date(letter.openedAt), "MMM d, h:mm a")}` : "Still sealed"}
                  </span>
                </summary>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm">{letter.text}</p>
              </details>
              <button
                type="button"
                onClick={() => remove(letter.id)}
                className="flex min-h-11 shrink-0 items-center rounded-full border border-border px-4 text-xs text-muted"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}