"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import Scrapbook from "@/components/Scrapbook";

export interface PostMedia {
  url: string;
  type: "image" | "video";
}

export interface PostSummary {
  id: string;
  title: string;
  content: string;
  date: string;
  media: PostMedia[];
  commentCount: number;
  hearts: number;
  location: { name: string; lat: number; lng: number } | null;
}

function videoPosterUrl(url: string): string {
  return url.replace(/\.[a-zA-Z0-9]+$/, ".jpg");
}

function CoverThumbnail({ item, alt, sizes }: { item: PostMedia; alt: string; sizes: string }) {
  return (
    <Image
      src={item.type === "video" ? videoPosterUrl(item.url) : item.url}
      alt={alt}
      fill
      sizes={sizes}
      className="object-cover"
    />
  );
}

const EXPAND_THRESHOLD = 180;

export default function PostsGallery({
  posts,
  emptyMessage,
}: {
  posts: PostSummary[];
  emptyMessage?: string;
}) {
  const [view, setView] = useState<"grid" | "list" | "scrapbook">("grid");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  function toggleExpanded(id: string, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  if (posts.length === 0) {
    return (
      <p className="py-20 text-center text-muted">
        {emptyMessage ?? "No posts yet — check back soon 💕"}
      </p>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-heading text-3xl text-pink-dark">Our Posts</h2>
        <div className="flex gap-1 rounded-full border border-border bg-surface p-1">
          <button
            type="button"
            onClick={() => setView("grid")}
            aria-label="Grid view"
            aria-pressed={view === "grid"}
            className={`flex min-h-9 min-w-11 items-center justify-center rounded-full px-3 text-sm transition pointer-coarse:min-h-11 ${
              view === "grid" ? "bg-pink-deep text-white" : "text-muted"
            }`}
          >
            ⚏
          </button>
          <button
            type="button"
            onClick={() => setView("list")}
            aria-label="List view"
            aria-pressed={view === "list"}
            className={`flex min-h-9 min-w-11 items-center justify-center rounded-full px-3 text-sm transition pointer-coarse:min-h-11 ${
              view === "list" ? "bg-pink-deep text-white" : "text-muted"
            }`}
          >
            ☰
          </button>
          <button
            type="button"
            onClick={() => setView("scrapbook")}
            aria-label="Scrapbook view"
            aria-pressed={view === "scrapbook"}
            className={`flex min-h-9 min-w-11 items-center justify-center rounded-full px-3 text-sm transition pointer-coarse:min-h-11 ${
              view === "scrapbook" ? "bg-pink-deep text-white" : "text-muted"
            }`}
          >
            ❀
          </button>
        </div>
      </div>

      {view === "scrapbook" ? (
        <Scrapbook posts={posts} />
      ) : view === "grid" ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
          {posts.map((post) => {
            const cover = post.media[0];
            return (
              <Link
                key={post.id}
                href={`/post/${post.id}`}
                className="group relative aspect-square overflow-hidden rounded-xl bg-cream"
              >
                {cover ? (
                  <CoverThumbnail
                    item={cover}
                    alt={post.title}
                    sizes="(max-width: 640px) 50vw, 33vw"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-3 text-center font-heading text-lg text-pink-dark">
                    {post.title}
                  </div>
                )}

                {cover && (
                  <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/70 via-black/10 to-transparent p-2">
                    <p className="text-[11px] text-white/90">
                      {format(new Date(post.date), "MMM d, yyyy")}
                    </p>
                    <p className="line-clamp-1 text-xs font-semibold text-white">
                      {post.title}
                    </p>
                  </div>
                )}

                {(cover?.type === "video" || post.media.length > 1) && (
                  <div className="absolute bottom-2 right-2 flex gap-1">
                    {cover?.type === "video" && (
                      <span className="rounded-full bg-black/50 px-1.5 py-0.5 text-xs text-white">
                        ▶
                      </span>
                    )}
                    {post.media.length > 1 && (
                      <span className="rounded-full bg-black/50 px-1.5 py-0.5 text-xs text-white">
                        🖼 {post.media.length}
                      </span>
                    )}
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {posts.map((post) => {
            const cover = post.media[0];
            return (
              <Link
                key={post.id}
                href={`/post/${post.id}`}
                className="block overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-center gap-3 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream text-lg">
                    💌
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{post.title}</p>
                    <p className="text-xs text-muted">
                      {format(new Date(post.date), "MMMM d, yyyy")}
                    </p>
                  </div>
                </div>

                {post.content && (
                  <div className="px-4 pb-3">
                    <p
                      className={`whitespace-pre-wrap break-words text-sm leading-relaxed ${
                        expandedIds.has(post.id) ? "" : "line-clamp-3"
                      }`}
                    >
                      {post.content}
                    </p>
                    {post.content.length > EXPAND_THRESHOLD && (
                      <button
                        type="button"
                        onClick={(e) => toggleExpanded(post.id, e)}
                        className="-ml-2 mt-1 flex min-h-9 items-center px-2 text-xs font-medium text-pink-deep hover:underline pointer-coarse:min-h-11"
                      >
                        {expandedIds.has(post.id) ? "View less" : "View more"}
                      </button>
                    )}
                  </div>
                )}

                {cover && (
                  <div className="relative aspect-[4/3] w-full bg-cream">
                    <CoverThumbnail
                      item={cover}
                      alt={post.title}
                      sizes="(max-width: 768px) 100vw, 672px"
                    />
                    {cover.type === "video" && (
                      <span className="absolute right-3 top-3 rounded-full bg-black/50 px-2 py-1 text-xs text-white">
                        ▶ Video
                      </span>
                    )}
                    {post.media.length > 1 && (
                      <span className="absolute left-3 top-3 rounded-full bg-black/50 px-2 py-1 text-xs text-white">
                        🖼 {post.media.length} items
                      </span>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-1 border-t border-border px-4 py-3 text-xs text-muted">
                  <span>💬</span>
                  <span>
                    {post.commentCount} comment{post.commentCount === 1 ? "" : "s"}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
