"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import { format } from "date-fns";
import { uploadMediaFiles } from "@/lib/uploadMedia";

export interface BucketEntry {
  id: string;
  title: string;
  doneAt: string | null;
  photoUrl: string | null;
}

export default function BucketList({ initialItems, isAdmin }: { initialItems: BucketEntry[]; isAdmin: boolean }) {
  const [items, setItems] = useState(initialItems);
  const [title, setTitle] = useState("");
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [celebrate, setCelebrate] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const done = items.filter((i) => i.doneAt).length;
  const ordered = [...items].sort((a, b) => Number(Boolean(a.doneAt)) - Number(Boolean(b.doneAt)));

  function replace(item: BucketEntry) {
    setItems((prev) => prev.map((i) => (i.id === item.id ? item : i)));
  }

  async function add(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setAdding(true);
    setError(null);
    try {
      const res = await fetch("/api/bucket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error ?? "Couldn't add that.");
      setItems((prev) => [...prev, data.item]);
      setTitle("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't add that.");
    } finally {
      setAdding(false);
    }
  }

  async function patch(id: string, body: object) {
    const res = await fetch(`/api/bucket/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error();
    replace((await res.json()).item);
  }

  async function toggle(item: BucketEntry) {
    const nowDone = !item.doneAt;
    setError(null);
    // Tick straight away, undo if the server disagrees.
    replace({ ...item, doneAt: nowDone ? new Date().toISOString() : null });
    if (nowDone) setCelebrate(item.id);
    try {
      await patch(item.id, { done: nowDone });
    } catch {
      replace(item);
      setError("Couldn't save that tick. Please try again.");
    }
  }

  async function addPhoto(id: string, file: File | undefined) {
    if (!file) return;
    setBusyId(id);
    setError(null);
    try {
      const [uploaded] = await uploadMediaFiles([file]);
      await patch(id, { photo: { url: uploaded.url, publicId: uploaded.publicId } });
    } catch {
      setError("Couldn't upload the photo.");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id: string) {
    if (!confirm("Remove this from the list?")) return;
    const res = await fetch(`/api/bucket/${id}`, { method: "DELETE" });
    if (res.ok) setItems((prev) => prev.filter((i) => i.id !== id));
    else setError("Couldn't remove it.");
  }

  return (
    <div>
      {items.length > 0 && (
        <div className="mb-4">
          <p className="text-sm text-muted">
            {done} of {items.length} done
          </p>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-border" aria-hidden="true">
            <div
              className="h-full origin-left bg-pink-deep transition-transform duration-300"
              style={{ transform: `scaleX(${done / items.length})` }}
            />
          </div>
        </div>
      )}

      <form onSubmit={add} className="flex gap-2">
        <label htmlFor="bucket-new" className="sr-only">
          Something we want to do
        </label>
        <input
          id="bucket-new"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a place or a plan"
          maxLength={120}
          className="min-w-0 flex-1 rounded-full border border-border bg-surface px-4 py-2 text-sm outline-none focus:border-pink-dark"
        />
        <button
          type="submit"
          disabled={adding || !title.trim()}
          className="min-h-11 shrink-0 rounded-full bg-pink-deep px-5 text-sm font-medium text-white transition-transform duration-150 active:scale-[0.97] disabled:opacity-50"
        >
          Add
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}

      {items.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted">Nothing yet. Where shall we go first?</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {ordered.map((item) => (
            <li key={item.id} className="relative rounded-2xl border border-border bg-surface p-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={Boolean(item.doneAt)}
                  aria-label={item.title}
                  onClick={() => toggle(item)}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 text-lg transition-transform duration-150 active:scale-[0.9] ${
                    item.doneAt ? "border-pink-deep bg-pink-deep text-white" : "border-pink text-transparent"
                  }`}
                >
                  ♥
                </button>
                <div className="min-w-0 flex-1">
                  <p className={`break-words ${item.doneAt ? "text-muted line-through" : "font-medium"}`}>
                    {item.title}
                  </p>
                  {item.doneAt && (
                    <p className="text-xs text-muted">We did it on {format(new Date(item.doneAt), "MMM d, yyyy")}</p>
                  )}
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    aria-label={`Remove ${item.title}`}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted"
                  >
                    ✕
                  </button>
                )}
              </div>

              {item.photoUrl && (
                <div className="relative mt-3 aspect-[4/3] w-full overflow-hidden rounded-xl bg-cream">
                  <Image src={item.photoUrl} alt={item.title} fill sizes="(max-width: 768px) 100vw, 640px" className="object-cover" />
                </div>
              )}
              {isAdmin && item.doneAt && (
                <label className="mt-2 flex min-h-11 w-fit cursor-pointer items-center rounded-full border border-border px-4 text-sm text-pink-deep">
                  {busyId === item.id ? "Uploading..." : item.photoUrl ? "Change photo" : "Add a photo"}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    disabled={busyId !== null}
                    onChange={(e) => addPhoto(item.id, e.target.files?.[0])}
                  />
                </label>
              )}

              {celebrate === item.id && (
                <span
                  aria-hidden="true"
                  className="float-heart pointer-events-none absolute left-6 top-2 text-2xl text-pink-dark"
                  onAnimationEnd={() => setCelebrate(null)}
                >
                  💕
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}