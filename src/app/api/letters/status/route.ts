import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Letter from "@/models/Letter";

// Public: "has my note been seen?" for the ids this browser sent. Returns no note contents.
export async function GET(request: NextRequest) {
  const ids = (request.nextUrl.searchParams.get("ids") ?? "")
    .split(",")
    .filter((id) => isValidObjectId(id))
    .slice(0, 10);
  if (ids.length === 0) return NextResponse.json({ statuses: [] });

  await connectToDatabase();
  const letters = await Letter.find({ _id: { $in: ids } })
    .select("seenAt")
    .lean<{ _id: { toString(): string }; seenAt: Date | null }[]>();

  return NextResponse.json({
    statuses: letters.map((l) => ({ id: l._id.toString(), seen: Boolean(l.seenAt) })),
  });
}