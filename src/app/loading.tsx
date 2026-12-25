/** Shown the moment a tab is tapped, while the next page is fetched. */
export default function Loading() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-4 sm:px-5 sm:py-10" role="status" aria-label="Loading">
      <div className="mx-auto h-9 w-48 animate-pulse rounded-full bg-cream motion-reduce:animate-none" />
      <div className="mt-4 h-36 animate-pulse rounded-3xl bg-cream motion-reduce:animate-none" />
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="aspect-square animate-pulse rounded-xl bg-cream motion-reduce:animate-none" />
        ))}
      </div>
    </div>
  );
}