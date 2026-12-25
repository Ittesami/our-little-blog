import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import BucketItem from "@/models/BucketItem";
import { serializeBucketItem } from "@/lib/serialize";

const MAX_ITEMS = 200;

// Public: add something to the shared list.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  if (!title || title.length > 120) {
    return NextResponse.json({ error: "Write it in up to 120 characters." }, { status: 400 });
  }

  await connectToDatabase();
  if ((await BucketItem.countDocuments()) >= MAX_ITEMS) {
    return NextResponse.json({ error: "The list is full. Tidy it up first." }, { status: 409 });
  }
  const item = await BucketItem.create({ title });
  return NextResponse.json({ item: serializeBucketItem(item) }, { status: 201 });
}