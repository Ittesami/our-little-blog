import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Post from "@/models/Post";

// Public: one tap, one heart.
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await connectToDatabase();
  let post;
  try {
    post = await Post.findByIdAndUpdate(id, { $inc: { hearts: 1 } }, { returnDocument: "after", timestamps: false }).lean<{
      hearts: number;
    }>();
  } catch {
    post = null;
  }
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
  return NextResponse.json({ hearts: post.hearts });
}