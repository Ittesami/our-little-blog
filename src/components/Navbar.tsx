import Link from "next/link";
import { NAV_ITEMS } from "@/lib/nav";

export default function Navbar() {
  return (
    <header className="safe-top sticky top-0 z-10 border-b border-border bg-surface/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-1 sm:px-5 sm:py-2">
        <Link href="/" className="flex min-h-11 items-center gap-2">
          <span className="text-2xl" aria-hidden="true">
            💌
          </span>
          <span className="font-heading text-2xl leading-none text-pink-dark sm:text-3xl">
            Our Little Blog
          </span>
        </Link>
        {/* Phones use the tab bar at the bottom instead. */}
        <nav className="hidden text-sm text-muted sm:flex">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className="flex min-h-11 items-center px-3 hover:text-pink-dark">
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}