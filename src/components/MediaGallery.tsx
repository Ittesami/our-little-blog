"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import type { PostMedia } from "@/components/PostsGallery";

const SWIPE_DISTANCE = 50;

function Slide({ item, alt, priority }: { item: PostMedia; alt: string; priority: boolean }) {
  if (item.type === "video") {
    return (
      <video
        controls
        playsInline
        preload="metadata"
        className="absolute inset-0 h-full w-full object-contain"
        src={item.url}
      />
    );
  }
  return (
    <Image
      src={item.url}
      alt={alt}
      fill
      sizes="(max-width: 768px) 100vw, 672px"
      className="object-cover"
      priority={priority}
    />
  );
}

const DOUBLE_TAP_MS = 320;

export default function MediaGallery({
  media,
  alt,
  onDoubleTap,
}: {
  media: PostMedia[];
  alt: string;
  onDoubleTap?: () => void;
}) {
  const [index, setIndex] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const lastTap = useRef(0);

  // Two quick taps (or a double-click) on a photo. Videos and the arrow buttons are left alone.
  function handleTap(e: React.MouseEvent) {
    if ((e.target as HTMLElement).closest("video, button")) return;
    if (e.timeStamp - lastTap.current < DOUBLE_TAP_MS) {
      lastTap.current = 0;
      onDoubleTap?.();
    } else {
      lastTap.current = e.timeStamp;
    }
  }

  if (media.length === 0) return null;

  if (media.length === 1) {
    const item = media[0];
    return (
      <div className="-mx-4 mt-4 sm:mx-0 sm:mt-6">
        {item.type === "video" ? (
          <video
            controls
            playsInline
            preload="metadata"
            className="w-full bg-black sm:rounded-2xl"
            src={item.url}
          />
        ) : (
          <div
            className="relative aspect-[4/3] w-full select-none overflow-hidden sm:rounded-2xl"
            onClick={handleTap}
          >
            <Slide item={item} alt={alt} priority />
          </div>
        )}
      </div>
    );
  }

  const current = media[index];

  function goTo(i: number) {
    setIndex((i + media.length) % media.length);
  }

  // Swipe left/right to change slide. Mostly-vertical drags are left alone so the page can still scroll,
  // and swipes that start on a video's controls are ignored so scrubbing doesn't flip the slide.
  function handleTouchStart(e: React.TouchEvent) {
    if (current.type === "video" && (e.target as HTMLElement).closest("video")) {
      touchStart.current = null;
      return;
    }
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  }

  function handleTouchEnd(e: React.TouchEvent) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    goTo(dx < 0 ? index + 1 : index - 1);
  }

  return (
    <div className="-mx-4 mt-4 sm:mx-0 sm:mt-6">
      <div
        className="relative aspect-[4/3] w-full select-none overflow-hidden bg-black sm:rounded-2xl"
        onClick={handleTap}
        style={{ touchAction: "pan-y" }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <Slide key={current.url} item={current} alt={`${alt} ${index + 1}`} priority={index === 0} />

        <button
          type="button"
          onClick={() => goTo(index - 1)}
          aria-label="Previous"
          className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-xl text-white transition active:scale-[0.95] pointer-coarse:h-11 pointer-coarse:w-11"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={() => goTo(index + 1)}
          aria-label="Next"
          className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-xl text-white transition active:scale-[0.95] pointer-coarse:h-11 pointer-coarse:w-11"
        >
          ›
        </button>

        <span className="absolute right-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-xs text-white">
          {index + 1} / {media.length}
        </span>
      </div>

      <div className="mt-1 flex justify-center">
        {media.map((item, i) => (
          <button
            key={item.url}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Go to item ${i + 1}`}
            aria-current={i === index}
            className="flex h-8 items-center justify-center px-1.5 pointer-coarse:h-11"
          >
            <span
              className={`block h-1.5 rounded-full transition-all ${
                i === index ? "w-5 bg-pink-dark" : "w-1.5 bg-border"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
