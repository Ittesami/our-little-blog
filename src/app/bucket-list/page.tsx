import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/mongodb";
import BucketItem, { type IBucketItem } from "@/models/BucketItem";
import { serializeBucketItem } from "@/lib/serialize";
import { ADMIN_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import BucketList from "@/components/BucketList";

export const dynamic = "force-dynamic";
export const metadata = { title: "Our bucket list" };

export default async function BucketListPage() {
  await connectToDatabase();
  const [items, cookieStore] = await Promise.all([BucketItem.find().sort({ createdAt: 1 }).lean(), cookies()]);
  const isAdmin = await verifySessionToken(cookieStore.get(ADMIN_COOKIE_NAME)?.value);

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-5 sm:py-10">
      <h1 className="font-heading text-4xl text-pink-dark">Our bucket list</h1>
      <p className="mb-4 text-sm text-muted">Places to go and things to do, together.</p>
      <BucketList
        isAdmin={isAdmin}
        initialItems={items.map((i) => serializeBucketItem(i as unknown as IBucketItem))}
      />
    </div>
  );
}