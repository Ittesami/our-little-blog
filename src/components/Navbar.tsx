import Link from "next/link";

export default function Navbar() {
  return (
    <header className="safe-top sticky top-0 z-10 border-b border-border bg-surface/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-5 py-2">
        <Link href="/" className="flex min-h-11 items-center gap-2">
          <span className="text-2xl" aria-hidden="true">
            💌
          </span>
          <span className="font-heading text-2xl leading-none text-pink-dark sm:text-3xl">
            Our Little Blog
          </span>
        </Link>
        <nav className="text-sm text-muted">
          <Link href="/" className="-mr-3 flex min-h-11 items-center px-3 hover:text-pink-dark">
            Home
          </Link>
        </nav>
      </div>
    </header>
  );
}
