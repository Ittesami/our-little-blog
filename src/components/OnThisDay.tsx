"use client";

import Link from "next/link";
import Image from "next/image";
import { useToday } from "@/lib/client";
import { sameDayAgo } from "@/lib/together";
import type { PostSummary } from "@/components/PostsGallery";

/** Memories from this day of the month, one or more months or years back. Hidden when there are none. */
export default function OnThisDay({ posts }: { posts: PostSummary[] }) {
  const today = useToday();
  if (!today) return null;

  const memories = posts
    .map((post) => ({ post, ago: sameDayAgo(post.date.slice(0, 10), today) }))
    .filter((m): m is { post: PostSummary; ago: string } => m.ago !== null)
    .slice(0, 3);
  if (memories.length === 0) return null;

  return (
    <section className="mb-8">
      <h2 className="font-heading text-3xl text-pink-dark">On this day</h2>
      <ul className="mt-2 space-y-2">
        {memories.map(({ post, ago }) => {
          const cover = post.media[0];
          return (
            <li key={post.id}>
              <Link
                href={`/post/${post.id}`}
                className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-3 transition-transform duration-150 active:scale-[0.98]"
              >
                <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-cream text-2xl">
                  {cover ? (
                    <Image
                      src={cover.type === "video" ? cover.url.replace(/\.[a-zA-Z0-9]+$/, ".jpg") : cover.url}
                      alt=""
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  ) : (
                    "💗"
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-medium">{post.title}</span>
                  <span className="block text-xs text-muted">{ago}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}