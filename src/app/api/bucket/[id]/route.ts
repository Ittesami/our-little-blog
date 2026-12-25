import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import BucketItem from "@/models/BucketItem";
import { serializeBucketItem } from "@/lib/serialize";
import { parseAssetInput } from "@/lib/audio";
import { deleteMedia } from "@/lib/cloudinary";
import { ADMIN_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

// Public: tick or untick (`done`). Admin: attach a photo (`photo`).
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const update: Record<string, unknown> = {};

  if (typeof body?.done === "boolean") update.doneAt = body.done ? new Date() : null;

  if (body?.photo !== undefined) {
    const isAdmin = await verifySessionToken(request.cookies.get(ADMIN_COOKIE_NAME)?.value);
    if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const photo = parseAssetInput(body.photo);
    if (photo === undefined) return NextResponse.json({ error: "Invalid photo" }, { status: 400 });
    update.photo = photo;
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "Nothing to change" }, { status: 400 });
  }

  await connectToDatabase();
  let item;
  try {
    item = await BucketItem.findByIdAndUpdate(id, update, { returnDocument: "after" });
  } catch {
    item = null;
  }
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ item: serializeBucketItem(item) });
}

// Admin.
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await connectToDatabase();
  try {
    const item = await BucketItem.findByIdAndDelete(id);
    if (item?.photo?.publicId) {
      await deleteMedia(item.photo.publicId, "image").catch((e) => console.error("Photo cleanup failed", e));
    }
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}