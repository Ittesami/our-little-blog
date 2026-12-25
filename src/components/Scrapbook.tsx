import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import type { PostSummary } from "@/components/PostsGallery";
import { daysBetween } from "@/lib/together";

const TILTS = [-2.5, 1.5, -1, 2.5, -1.8, 0.8];
/** Posts no more than this many days apart belong to the same trip. */
const TRIP_GAP_DAYS = 2;

function groupIntoTrips(posts: PostSummary[]): PostSummary[][] {
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  const trips: PostSummary[][] = [];
  for (const post of sorted) {
    const trip = trips[trips.length - 1];
    const previous = trip?.[trip.length - 1];
    if (previous && daysBetween(post.date.slice(0, 10), previous.date.slice(0, 10)) <= TRIP_GAP_DAYS) {
      trip.push(post);
    } else {
      trips.push([post]);
    }
  }
  return trips;
}

function tripDates(trip: PostSummary[]): string {
  const newest = new Date(trip[0].date);
  const oldest = new Date(trip[trip.length - 1].date);
  if (format(newest, "yyyy-MM-dd") === format(oldest, "yyyy-MM-dd")) return format(newest, "MMMM d, yyyy");
  return `${format(oldest, "MMM d")} to ${format(newest, "MMM d, yyyy")}`;
}

/** Trips as pages of tilted prints with handwritten captions. */
export default function Scrapbook({ posts }: { posts: PostSummary[] }) {
  return (
    <div className="space-y-10">
      {groupIntoTrips(posts).map((trip) => {
        const places = Array.from(new Set(trip.map((p) => p.location?.name).filter(Boolean)));
        return (
          <section key={trip[0].id}>
            <h3 className="font-heading text-3xl text-pink-dark">
              {places.length > 0 ? places.join(", ") : tripDates(trip)}
            </h3>
            {places.length > 0 && <p className="text-xs text-muted">{tripDates(trip)}</p>}
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 px-1 sm:grid-cols-3">
              {[...trip].reverse().map((post, i) => {
                const cover = post.media[0];
                return (
                  <Link
                    key={post.id}
                    href={`/post/${post.id}`}
                    className="polaroid block bg-surface p-2 pb-3 shadow-md"
                    style={{ rotate: `${TILTS[i % TILTS.length]}deg` }}
                  >
                    <span className="relative flex aspect-square items-center justify-center overflow-hidden bg-cream">
                      {cover ? (
                        <Image
                          src={cover.type === "video" ? cover.url.replace(/\.[a-zA-Z0-9]+$/, ".jpg") : cover.url}
                          alt={post.title}
                          fill
                          sizes="(max-width: 640px) 45vw, 240px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="text-3xl" aria-hidden="true">
                          💗
                        </span>
                      )}
                    </span>
                    <span className="mt-2 line-clamp-2 block text-center font-heading text-xl leading-tight">
                      {post.title}
                    </span>
                    <span className="block text-center text-[11px] text-muted">
                      {format(new Date(post.date), "MMM d")}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}