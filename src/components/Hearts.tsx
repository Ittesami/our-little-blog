"use client";

import { useImperativeHandle, useRef, useState, type Ref } from "react";

export interface HeartsHandle {
  send: () => void;
}

/** The heart button under a post. A double-tap on the photo calls the same `send`. */
export default function Hearts({
  postId,
  initialHearts,
  ref,
}: {
  postId: string;
  initialHearts: number;
  ref?: Ref<HeartsHandle>;
}) {
  const [count, setCount] = useState(initialHearts);
  const [floating, setFloating] = useState<{ id: number; x: number; delay: number }[]>([]);
  const nextId = useRef(0);

  async function send() {
    const burst = Array.from({ length: 5 }, (_, i) => ({
      id: nextId.current++,
      x: Math.round(Math.random() * 120 - 60),
      delay: i * 60,
    }));
    setFloating((prev) => [...prev, ...burst]);
    setCount((c) => c + 1);
    try {
      const res = await fetch(`/api/posts/${postId}/hearts`, { method: "POST" });
      if (!res.ok) throw new Error();
    } catch {
      setCount((c) => Math.max(0, c - 1));
    }
  }

  useImperativeHandle(ref, () => ({ send }));

  return (
    <div className="relative mt-3 flex justify-center">
      <button
        type="button"
        onClick={send}
        aria-label={`Send a heart, ${count} so far`}
        className="flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface px-5 text-sm text-pink-deep transition-transform duration-150 active:scale-[0.95]"
      >
        <span className="text-lg" aria-hidden="true">
          ♥
        </span>
        {count}
      </button>
      {floating.map((h) => (
        <span
          key={h.id}
          aria-hidden="true"
          className="float-heart pointer-events-none absolute bottom-2 left-1/2 text-2xl text-pink-dark"
          style={{ marginLeft: h.x, animationDelay: `${h.delay}ms` }}
          onAnimationEnd={() => setFloating((prev) => prev.filter((f) => f.id !== h.id))}
        >
          ♥
        </span>
      ))}
    </div>
  );
}