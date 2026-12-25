import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Letter, { type ILetter } from "@/models/Letter";
import { serializeLetter } from "@/lib/serialize";
import { deleteMedia } from "@/lib/cloudinary";

// Admin: mark one note seen / unseen.
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  if (typeof body?.seen !== "boolean") {
    return NextResponse.json({ error: "`seen` must be true or false" }, { status: 400 });
  }

  await connectToDatabase();
  let letter;
  try {
    letter = await Letter.findByIdAndUpdate(
      id,
      { seenAt: body.seen ? new Date() : null },
      { returnDocument: "after" }
    ).lean();
  } catch {
    letter = null;
  }
  if (!letter) {
    return NextResponse.json({ error: "Note not found" }, { status: 404 });
  }

  const unseenCount = await Letter.countDocuments({ seenAt: null });
  return NextResponse.json({ letter: serializeLetter(letter as unknown as ILetter), unseenCount });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await connectToDatabase();
  try {
    const letter = await Letter.findByIdAndDelete(id);
    if (letter?.audio?.publicId) {
      await deleteMedia(letter.audio.publicId, "video").catch((e) => console.error("Voice cleanup failed", e));
    }
  } catch {
    return NextResponse.json({ error: "Note not found" }, { status: 404 });
  }
  const unseenCount = await Letter.countDocuments({ seenAt: null });
  return NextResponse.json({ ok: true, unseenCount });
}
