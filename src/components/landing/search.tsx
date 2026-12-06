"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

const TRIES = ["Rembrandt", "Hokusai", "Hagia Sophia", "Book of Hours", "Bauhaus", "Piranesi"];

export function LandingSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");

  const go = (value: string) => {
    const query = value.trim();
    if (!query) return;
    router.push(`/library?q=${encodeURIComponent(query)}`);
  };

  return (
    <div className="mt-8">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(q);
        }}
        className="flex max-w-[560px] items-stretch border border-ink/70 bg-card shadow-[4px_4px_0_0_rgba(23,21,15,0.08)]"
        role="search"
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="A maker, a place, a subject"
          aria-label="Search the open collections"
          dir="auto"
          className="h-12 min-w-0 flex-1 bg-transparent px-4 text-[15.5px] outline-none placeholder:text-ink-3"
        />
        <button
          type="submit"
          className="group inline-flex shrink-0 items-center gap-2 border-l border-ink/70 bg-foreground px-4 text-[14.5px] font-medium text-background transition-colors hover:bg-[var(--stamp)]"
        >
          Search the shelf
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <span className="label-mono">Try</span>
        {TRIES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => go(t)}
            className="text-[14px] text-ink-2 underline decoration-border-strong underline-offset-4 transition-colors hover:text-foreground hover:decoration-ink-3"
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}
