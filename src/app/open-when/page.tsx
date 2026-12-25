import { connectToDatabase } from "@/lib/mongodb";
import OpenWhen, { type IOpenWhen } from "@/models/OpenWhen";
import OpenWhenList from "@/components/OpenWhenList";

export const dynamic = "force-dynamic";
export const metadata = { title: "Open when..." };

export default async function OpenWhenPage() {
  await connectToDatabase();
  // Only labels leave the server here. A letter's words are sent when its seal is broken.
  const letters = await OpenWhen.find().select("label openedAt").sort({ createdAt: 1 }).lean<IOpenWhen[]>();

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-5 sm:py-10">
      <h1 className="font-heading text-4xl text-pink-dark">Open when...</h1>
      <p className="mb-5 text-sm text-muted">Letters for particular moments.</p>
      {letters.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted">No letters yet. They are on their way 💌</p>
      ) : (
        <OpenWhenList
          letters={letters.map((l) => ({ id: l._id.toString(), label: l.label, opened: Boolean(l.openedAt) }))}
        />
      )}
    </div>
  );
}