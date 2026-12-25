"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/nav";
import { OPEN_NOTE_EVENT } from "@/lib/events";

export default function TabBar() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  const tab = (item: (typeof NAV_ITEMS)[number]) => {
    const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
    return (
      <li key={item.href} className="flex-1">
        <Link
          href={item.href}
          aria-current={active ? "page" : undefined}
          className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] transition-transform duration-150 active:scale-[0.95] ${
            active ? "font-semibold text-pink-deep" : "text-muted"
          }`}
        >
          <span className="text-xl leading-none" aria-hidden="true">
            {item.icon}
          </span>
          {item.label}
        </Link>
      </li>
    );
  };

  return (
    <nav
      aria-label="Main"
      className="tabbar fixed inset-x-0 bottom-0 z-10 border-t border-border bg-surface/95 sm:hidden"
    >
      <ul className="flex items-stretch">
        {NAV_ITEMS.slice(0, 2).map(tab)}
        {/* The one primary action, in the middle where either thumb reaches it. */}
        <li className="flex-1">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(OPEN_NOTE_EVENT))}
            aria-label="Write me a note"
            className="group flex min-h-14 w-full flex-col items-center justify-end gap-0.5 pb-1.5 text-[11px] font-semibold text-pink-deep"
          >
            <span
              aria-hidden="true"
              className="-mt-5 flex h-12 w-12 items-center justify-center rounded-full border-4 border-surface bg-pink-deep text-lg text-white shadow-md transition-transform duration-150 group-active:scale-[0.92]"
            >
              ✎
            </span>
            Write
          </button>
        </li>
        {NAV_ITEMS.slice(2).map(tab)}
      </ul>
    </nav>
  );
}