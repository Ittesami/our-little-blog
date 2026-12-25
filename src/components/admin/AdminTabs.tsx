"use client";

import { ReactNode, useState } from "react";

export interface AdminSection {
  id: string;
  label: string;
  title: string;
  badge?: number;
  content: ReactNode;
}

/** One admin job at a time instead of one very long page. Hidden sections stay mounted, so drafts survive. */
export default function AdminTabs({ sections }: { sections: AdminSection[] }) {
  const [active, setActive] = useState(sections[0].id);

  return (
    <div className="mt-4">
      <div
        role="tablist"
        aria-label="Admin sections"
        className="admin-tabs sticky z-[5] grid grid-cols-5 gap-1 rounded-2xl border border-border bg-surface p-1"
      >
        {sections.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            id={`tab-${s.id}`}
            aria-selected={active === s.id}
            aria-controls={`panel-${s.id}`}
            onClick={() => {
              setActive(s.id);
              window.scrollTo({ top: 0 });
            }}
            className={`relative flex min-h-12 items-center justify-center rounded-xl text-center text-[11px] leading-tight min-[360px]:text-xs transition-transform duration-150 active:scale-[0.96] sm:text-sm ${
              active === s.id ? "bg-pink-deep font-semibold text-white" : "text-muted"
            }`}
          >
            {s.label}
            {s.badge ? (
              <span className="absolute -right-0.5 -top-1 rounded-full border-2 border-surface bg-pink-deep px-1.5 text-[10px] font-semibold text-white">
                {s.badge}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {sections.map((s) => (
        <section
          key={s.id}
          role="tabpanel"
          id={`panel-${s.id}`}
          aria-labelledby={`tab-${s.id}`}
          hidden={active !== s.id}
          className="mt-5"
        >
          <h2 className="font-heading text-2xl text-pink-dark">{s.title}</h2>
          {s.content}
        </section>
      ))}
    </div>
  );
}