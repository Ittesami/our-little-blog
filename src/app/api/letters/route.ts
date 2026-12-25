import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Letter, { type ILetter } from "@/models/Letter";
import { serializeLetter } from "@/lib/serialize";
import { uploadVoice } from "@/lib/cloudinary";
import { MAX_VOICE_BYTES } from "@/lib/constants";

const MAX_LETTER_LENGTH = 2000;
const MAX_PER_HOUR = 20;
const LIST_LIMIT = 100;

// Public: the visitor sends a note, as JSON (text) or form data (text and a voice recording).
// Everything else here is admin-only, see src/proxy.ts.
export async function POST(request: NextRequest) {
  let text = "";
  let voice: File | null = null;

  if (request.headers.get("content-type")?.startsWith("multipart/form-data")) {
    const form = await request.formData().catch(() => null);
    const rawText = form?.get("text");
    const rawVoice = form?.get("voice");
    text = typeof rawText === "string" ? rawText.trim() : "";
    voice = rawVoice instanceof File && rawVoice.size > 0 ? rawVoice : null;
  } else {
    const body = await request.json().catch(() => null);
    text = typeof body?.text === "string" ? body.text.trim() : "";
  }

  if (!text && !voice) {
    return NextResponse.json({ error: "Write or record something first." }, { status: 400 });
  }
  if (text.length > MAX_LETTER_LENGTH) {
    return NextResponse.json(
      { error: `Notes can be up to ${MAX_LETTER_LENGTH} characters.` },
      { status: 400 }
    );
  }
  if (voice && (voice.size > MAX_VOICE_BYTES || !voice.type.startsWith("audio/"))) {
    return NextResponse.json({ error: "That recording is too long to send." }, { status: 400 });
  }

  await connectToDatabase();

  // Cheap safety net in case the link ever leaks: cap how many notes can pile up per hour.
  const recent = await Letter.countDocuments({
    createdAt: { $gte: new Date(Date.now() - 60 * 60 * 1000) },
  });
  if (recent >= MAX_PER_HOUR) {
    return NextResponse.json(
      { error: "That's a lot of notes at once. Try again in a little while." },
      { status: 429 }
    );
  }

  let audio = null;
  if (voice) {
    try {
      audio = await uploadVoice(Buffer.from(await voice.arrayBuffer()));
    } catch (error) {
      console.error("Voice note upload failed", error);
      return NextResponse.json(
        { error: "Couldn't upload the recording. Please try again." },
        { status: 502 }
      );
    }
  }

  const letter = await Letter.create({ text, audio });
  return NextResponse.json({ letter: serializeLetter(letter) }, { status: 201 });
}

// Admin: ?filter=unseen, or ?from=<ISO>&to=<ISO> for a single day (the browser sends its own local-day bounds).
export async function GET(request: NextRequest) {
  await connectToDatabase();
  const params = request.nextUrl.searchParams;
  const filter = params.get("filter");
  const from = params.get("from");
  const to = params.get("to");

  const query: Record<string, unknown> = {};
  if (filter === "unseen") {
    query.seenAt = null;
  } else if (from && to) {
    const start = new Date(from);
    const end = new Date(to);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return NextResponse.json({ error: "Invalid date range" }, { status: 400 });
    }
    query.createdAt = { $gte: start, $lt: end };
  }

  const [letters, unseenCount] = await Promise.all([
    // Newest first, so a long backlog never hides the latest note behind the limit.
    Letter.find(query).sort({ createdAt: -1 }).limit(LIST_LIMIT).lean(),
    Letter.countDocuments({ seenAt: null }),
  ]);

  return NextResponse.json({
    letters: letters.map((l) => serializeLetter(l as unknown as ILetter)),
    unseenCount,
  });
}

// Admin: mark every unseen note as seen.
export async function PATCH() {
  await connectToDatabase();
  await Letter.updateMany({ seenAt: null }, { seenAt: new Date() });
  return NextResponse.json({ ok: true, unseenCount: 0 });
}