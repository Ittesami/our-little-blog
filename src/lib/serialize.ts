import type { IPost } from "@/models/Post";
import type { IMessage } from "@/models/Message";
import type { IComment } from "@/models/Comment";
import type { ILetter } from "@/models/Letter";
import type { IBucketItem } from "@/models/BucketItem";

export function serializePost(post: IPost) {
  return {
    id: post._id.toString(),
    title: post.title,
    content: post.content,
    date: post.date.toISOString(),
    media: (post.media ?? []).map((m) => ({ url: m.url, type: m.type })),
    commentCount: post.commentCount ?? 0,
    hearts: post.hearts ?? 0,
    location: post.location
      ? { name: post.location.name, lat: post.location.lat, lng: post.location.lng }
      : null,
    createdAt: post.createdAt.toISOString(),
  };
}

export function serializeMessage(message: IMessage) {
  return {
    id: message._id.toString(),
    date: message.date.toISOString(),
    text: message.text ?? "",
    audioUrl: message.audio?.url ?? null,
  };
}

export function serializeBucketItem(item: IBucketItem) {
  return {
    id: item._id.toString(),
    title: item.title,
    doneAt: item.doneAt ? item.doneAt.toISOString() : null,
    photoUrl: item.photo?.url ?? null,
  };
}

export function serializeLetter(letter: ILetter) {
  return {
    id: letter._id.toString(),
    text: letter.text ?? "",
    audioUrl: letter.audio?.url ?? null,
    seenAt: letter.seenAt ? letter.seenAt.toISOString() : null,
    createdAt: letter.createdAt.toISOString(),
  };
}

export function serializeComment(comment: IComment) {
  return {
    id: comment._id.toString(),
    postId: comment.postId.toString(),
    name: comment.name,
    text: comment.text,
    createdAt: comment.createdAt.toISOString(),
  };
}
