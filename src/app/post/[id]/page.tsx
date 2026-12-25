import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { connectToDatabase } from "@/lib/mongodb";
import Post, { type IPost } from "@/models/Post";
import Comment, { type IComment } from "@/models/Comment";
import { serializePost, serializeComment } from "@/lib/serialize";
import CommentSection from "@/components/CommentSection";
import PostMoments from "@/components/PostMoments";

export const dynamic = "force-dynamic";

export default async function PostPage(props: PageProps<"/post/[id]">) {
  const { id } = await props.params;
  await connectToDatabase();

  let post;
  try {
    post = await Post.findById(id).lean();
  } catch {
    post = null;
  }

  if (!post) {
    notFound();
  }

  const comments = await Comment.find({ postId: id }).sort({ createdAt: 1 }).lean();

  const serializedPost = serializePost(post as unknown as IPost);
  const serializedComments = comments.map((c) => serializeComment(c as unknown as IComment));

  return (
    <article className="mx-auto max-w-2xl px-4 py-3 sm:px-5 sm:py-10">
      <Link href="/" className="-ml-3 flex min-h-11 w-fit items-center px-3 text-sm text-muted hover:text-pink-dark">
        ← back
      </Link>

      <h1 className="mt-2 break-words font-heading text-4xl text-pink-dark">{serializedPost.title}</h1>
      <p className="mt-1 text-sm text-muted">
        {format(new Date(serializedPost.date), "EEEE, MMMM d, yyyy")}
        {serializedPost.location?.name && `, in ${serializedPost.location.name}`}
      </p>

      <PostMoments
        postId={serializedPost.id}
        media={serializedPost.media}
        alt={serializedPost.title}
        hearts={serializedPost.hearts}
      />

      <div className="mt-6 whitespace-pre-wrap break-words text-base leading-relaxed">
        {serializedPost.content}
      </div>

      <CommentSection postId={serializedPost.id} initialComments={serializedComments} />
    </article>
  );
}
