"use client";

import { useRef } from "react";
import MediaGallery from "@/components/MediaGallery";
import Hearts, { type HeartsHandle } from "@/components/Hearts";
import type { PostMedia } from "@/components/PostsGallery";

/** Photos plus hearts, wired so a double-tap on a photo sends one. */
export default function PostMoments({
  postId,
  media,
  alt,
  hearts,
}: {
  postId: string;
  media: PostMedia[];
  alt: string;
  hearts: number;
}) {
  const heartsRef = useRef<HeartsHandle>(null);
  return (
    <>
      <MediaGallery media={media} alt={alt} onDoubleTap={() => heartsRef.current?.send()} />
      <Hearts ref={heartsRef} postId={postId} initialHearts={hearts} />
    </>
  );
}