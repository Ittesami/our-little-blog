import Link from "next/link";
import { format } from "date-fns";
import { connectToDatabase } from "@/lib/mongodb";
import Post, { type IPost } from "@/models/Post";
import TripMap, { type MapPlace } from "@/components/TripMap";

export const dynamic = "force-dynamic";
export const metadata = { title: "Our map" };

export default async function MapPage() {
  await connectToDatabase();
  const posts = await Post.find({ "location.lat": { $exists: true } })
    .sort({ date: -1 })
    .lean<IPost[]>();

  // One pin per spot: posts within about 100 metres of each other share it.
  const places = new Map<string, MapPlace>();
  for (const post of posts) {
    const { lat, lng, name } = post.location!;
    const key = `${lat.toFixed(3)},${lng.toFixed(3)}`;
    const place = places.get(key) ?? { key, name, lat, lng, posts: [] };
    place.posts.push({ id: post._id.toString(), title: post.title, date: format(post.date, "MMM d, yyyy") });
    places.set(key, place);
  }
  const list = Array.from(places.values());

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-5 sm:py-10">
      <h1 className="font-heading text-4xl text-pink-dark">Our map</h1>
      <p className="mb-4 text-sm text-muted">
        {list.length === 0
          ? "Pins appear here once a memory has a place."
          : `${list.length} ${list.length === 1 ? "place" : "places"} together so far`}
      </p>

      <TripMap places={list} />

      {list.length > 0 && (
        <ul className="mt-6 space-y-3">
          {list.map((place) => (
            <li key={place.key} className="rounded-2xl border border-border bg-surface p-4">
              <p className="font-medium text-pink-deep">{place.name || "Our spot"}</p>
              {place.posts.map((post) => (
                <Link key={post.id} href={`/post/${post.id}`} className="flex min-h-11 items-center justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate">{post.title}</span>
                  <span className="shrink-0 text-xs text-muted">{post.date}</span>
                </Link>
              ))}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}