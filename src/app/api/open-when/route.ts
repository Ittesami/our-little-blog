import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import OpenWhen from "@/models/OpenWhen";

// Admin: write a new sealed letter.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const label = typeof body?.label === "string" ? body.label.trim() : "";
  const text = typeof body?.text === "string" ? body.text.trim() : "";

  if (!label || !text) {
    return NextResponse.json({ error: "Both the moment and the letter are needed." }, { status: 400 });
  }
  if (label.length > 80 || text.length > 4000) {
    return NextResponse.json({ error: "That's too long." }, { status: 400 });
  }

  await connectToDatabase();
  await OpenWhen.create({ label, text });
  return NextResponse.json({ ok: true }, { status: 201 });
}