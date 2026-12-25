"use client";

import { useState } from "react";
import MessageOfDay, { type MessageData } from "@/components/MessageOfDay";
import PostsGallery, { type PostSummary } from "@/components/PostsGallery";
import OnThisDay from "@/components/OnThisDay";

export default function HomeExplorer({
  initialPosts,
  initialMessage,
  messageDays,
}: {
  initialPosts: PostSummary[];
  initialMessage: MessageData | null;
  /** Days (YYYY-MM-DD) that have a note, so the memory jar can land on them too. */
  messageDays: string[];
}) {
  const [selectedDate, setSelectedDate] = useState("");
  const [posts, setPosts] = useState(initialPosts);
  const [message, setMessage] = useState(initialMessage);
  const [loading, setLoading] = useState(false);

  const memoryDays = Array.from(new Set([...initialPosts.map((p) => p.date.slice(0, 10)), ...messageDays]));

  async function handleDateChange(value: string) {
    setSelectedDate(value);

    if (!value) {
      setPosts(initialPosts);
      setMessage(initialMessage);
      return;
    }

    setLoading(true);
    try {
      const [postsData, messageData] = await Promise.all([
        fetch(`/api/posts?date=${value}`).then((r) => r.json()),
        fetch(`/api/messages?date=${value}`).then((r) => r.json()),
      ]);
      setPosts(postsData.posts ?? []);
      setMessage(messageData.message ?? null);
    } finally {
      setLoading(false);
    }
  }

  function openMemoryJar() {
    const others = memoryDays.filter((d) => d !== selectedDate);
    if (others.length === 0) return;
    handleDateChange(others[Math.floor(Math.random() * others.length)]);
  }

  return (
    <div>
      <div className="mb-5 flex items-center gap-2 rounded-full border border-border bg-surface p-1.5 pl-3 sm:mb-6 sm:pl-4">
        <label htmlFor="browse-date" className="shrink-0 text-sm text-muted">
          Date
        </label>
        <input
          id="browse-date"
          type="date"
          value={selectedDate}
          onChange={(e) => handleDateChange(e.target.value)}
          className="min-w-0 flex-1 rounded-full border border-border bg-background px-3 py-2 text-sm outline-none focus:border-pink-dark"
        />
        {selectedDate && (
          <button
            type="button"
            onClick={() => handleDateChange("")}
            className="flex min-h-11 shrink-0 items-center rounded-full px-2 text-xs text-muted underline active:scale-[0.97]"
          >
            Show all
          </button>
        )}
        {memoryDays.length > 1 && (
          <button
            type="button"
            onClick={openMemoryJar}
            disabled={loading}
            aria-label="Pull a memory from the jar"
            className="flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1 rounded-full border border-border px-2.5 text-sm text-pink-deep transition-transform duration-150 active:scale-[0.97] disabled:opacity-50"
          >
            <span aria-hidden="true">🫙</span>
            {!selectedDate && (
              <span>
                <span className="hidden sm:inline">Memory </span>Jar
              </span>
            )}
          </button>
        )}
      </div>

      {loading ? (
        <p className="py-16 text-center text-sm text-muted">Loading…</p>
      ) : (
        <>
          {message ? (
            <MessageOfDay message={message} />
          ) : (
            selectedDate && <p className="mb-10 text-center text-sm text-muted">No note for this day 💌</p>
          )}
          {!selectedDate && <OnThisDay posts={initialPosts} />}
          <PostsGallery posts={posts} emptyMessage={selectedDate ? "No posts on this day." : undefined} />
        </>
      )}
    </div>
  );
}