import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import OpenWhen from "@/models/OpenWhen";

// Admin.
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await connectToDatabase();
  try {
    await OpenWhen.findByIdAndDelete(id);
  } catch {
    return NextResponse.json({ error: "Letter not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}