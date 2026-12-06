"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLibrary } from "@/lib/store";

export function RecentView() {
  const { recent, clearRecent, hydrated } = useLibrary();
  const router = useRouter();

  return (
    <div className="px-4 pb-24 pt-6 sm:px-6 lg:px-8">
      <header className="border-b border-border-strong pb-4">
        <p className="label-mono">This browser</p>
        <h1 className="mt-1 font-serif text-[clamp(30px,4vw,44px)] leading-none tracking-[-0.01em]">
          Recent searches
        </h1>
        <p className="mt-2 max-w-[62ch] text-[14.5px] text-ink-2">
          Kept on this device only, so a sensitive name never leaves it again when you return.
        </p>
      </header>

      {!hydrated ? (
        <p className="py-20 text-center font-mono text-[12px] uppercase tracking-[0.14em] text-ink-3">
          Reading…
        </p>
      ) : recent.length === 0 ? (
        <div className="mx-auto max-w-[520px] py-20 text-center">
          <p className="font-serif text-[30px]">No searches yet.</p>
          <p className="mt-2 text-[15px] text-ink-2">
            Every query you run is listed here, ready to run again.
          </p>
          <Link href="/library" className="mt-5 inline-block bg-foreground px-3.5 py-2 text-[14px] text-background">
            Open the desk
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={clearRecent}
              className="border border-border-strong px-2.5 py-1.5 text-[13px] text-ink-2 hover:border-ink-3"
            >
              Clear history
            </button>
          </div>
          <ul className="mt-4 border-t border-border-strong">
            {recent.map((r, i) => (
              <li key={r.query + r.at}>
                <button
                  type="button"
                  onClick={() => router.push(`/library?q=${encodeURIComponent(r.query)}`)}
                  className="group grid w-full grid-cols-[38px_minmax(0,1fr)_auto] items-baseline gap-3 border-b border-border py-3 text-left"
                >
                  <span className="font-mono text-[11.5px] text-ink-3">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="truncate font-display text-[16px] font-medium group-hover:text-[var(--stamp)]">
                    {r.query}
                  </span>
                  <span className="font-mono text-[11.5px] text-ink-3">
                    {r.count} plates · {new Date(r.at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
