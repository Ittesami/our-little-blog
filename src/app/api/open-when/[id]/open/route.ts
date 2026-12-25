import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import OpenWhen, { type IOpenWhen } from "@/models/OpenWhen";

// Public: break the seal. The text is only ever sent from here.
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await connectToDatabase();
  let letter;
  try {
    letter = await OpenWhen.findById(id);
  } catch {
    letter = null;
  }
  if (!letter) return NextResponse.json({ error: "Letter not found" }, { status: 404 });

  if (!letter.openedAt) {
    letter.openedAt = new Date();
    await letter.save();
  }
  const { label, text } = letter as IOpenWhen;
  return NextResponse.json({ label, text });
}