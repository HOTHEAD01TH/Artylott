"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { SOURCES, SOURCE_GROUPS, SOURCE_FACTS, LINKOUTS } from "@/lib/art/adapters";

export function SourcesView({ initialGroup }: { initialGroup?: string }) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"live" | "linkout" | "all">("live");
  const group = initialGroup;
  const q = query.trim().toLowerCase();

  const live = SOURCES.filter((s) => {
    if (group && s.kind !== group) return false;
    if (!q) return true;
    const facts = SOURCE_FACTS[s.id];
    return [s.name, s.institution, facts?.formats, facts?.country, s.id]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  const linkouts = LINKOUTS.filter((l) => {
    if (!q) return true;
    return [l.name, l.group, l.country, l.note].filter(Boolean).join(" ").toLowerCase().includes(q);
  });

  const linkoutGroups = [...new Set(linkouts.map((l) => l.group))];

  return (
    <div className="px-4 pb-24 pt-6 sm:px-6 lg:px-8">
      <header className="border-b border-border-strong pb-5">
        <p className="label-mono">What is on the shelf</p>
        <h1 className="mt-1 max-w-[20ch] font-serif text-[clamp(34px,5vw,58px)] leading-[0.95] tracking-[-0.015em]">
          {SOURCES.length} collections answer here. {LINKOUTS.length} more open in a tab.
        </h1>
        <p className="mt-3 max-w-[76ch] text-[15px] leading-relaxed text-ink-2">
          The live shelf is searched by Artylott itself, through each collection&apos;s own API. Some
          institutions still publish no searchable API, keep their images behind a sign-in, or
          block automated requests: those open with your query already filled in, wherever you are
          signed in.
        </p>
      </header>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="relative flex h-8 w-full max-w-[320px] items-center border border-border-strong bg-card">
          <Search className="ml-2 size-3.5 text-ink-3" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter collections"
            aria-label="Filter collections"
            className="h-full w-full bg-transparent px-2 text-[13.5px] outline-none placeholder:text-ink-3"
          />
        </label>
        <div className="flex border border-border-strong">
          {(
            [
              ["live", `Live (${SOURCES.length})`],
              ["linkout", `Link-outs (${LINKOUTS.length})`],
              ["all", "Everything"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setTab(value)}
              aria-pressed={tab === value}
              className={`border-l border-border-strong px-2.5 py-1.5 text-[13px] first:border-l-0 ${
                tab === value ? "bg-foreground text-background" : "text-ink-2 hover:bg-secondary"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {group && (
          <Link href="/library/sources" className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-ink-3 underline underline-offset-2 hover:text-foreground">
            clear group filter
          </Link>
        )}
      </div>

      {tab !== "linkout" && (
        <section className="mt-8">
          <div className="flex items-baseline justify-between border-b border-border-strong pb-1.5">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.01em]">Searched live</h2>
            <span className="font-mono text-[11.5px] text-ink-3">{live.length} shown</span>
          </div>

          <div className="mt-1">
            {SOURCE_GROUPS.filter((g) => !group || g.kind === group).map((g) => {
              const rows = live.filter((s) => s.kind === g.kind);
              if (!rows.length) return null;
              return (
                <div key={g.kind} className="mt-5">
                  <p className="label-mono">{g.label} — {g.note}</p>
                  <ul className="mt-1.5 border-t border-border">
                    {rows.map((s) => {
                      const facts = SOURCE_FACTS[s.id];
                      return (
                        <li
                          key={s.id}
                          className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] items-baseline gap-3 border-b border-border py-2.5 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_minmax(0,0.9fr)_auto]"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-display text-[15.5px] font-medium">{s.name}</p>
                            <p className="truncate text-[12.5px] text-ink-3">{s.institution || "Aggregator"}</p>
                          </div>
                          <p className="hidden truncate text-[13px] text-ink-2 sm:block">
                            {facts?.formats || "—"}
                          </p>
                          <p className="truncate font-mono text-[11.5px] uppercase tracking-[0.1em] text-ink-3">
                            {facts?.country || ""} {facts?.scale ? `· ${facts.scale}` : ""}
                          </p>
                          <Link
                            href={`/library?src=${s.id}`}
                            className="inline-flex items-center gap-1 text-[13px] underline decoration-border-strong underline-offset-2 hover:text-[var(--stamp)]"
                          >
                            Search <ArrowUpRight className="size-3" aria-hidden="true" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
            {live.length === 0 && (
              <p className="py-10 text-center text-[14px] text-ink-3">No live collection matches that.</p>
            )}
          </div>
        </section>
      )}

      {tab !== "live" && (
        <section className="mt-10">
          <div className="flex items-baseline justify-between border-b border-border-strong pb-1.5">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.01em]">Open in a new tab</h2>
            <span className="font-mono text-[11.5px] text-ink-3">{linkouts.length} shown</span>
          </div>
          {linkoutGroups.map((lg) => (
            <div key={lg} className="mt-5">
              <p className="label-mono">{lg}</p>
              <ul className="mt-1.5 grid grid-cols-1 gap-x-8 border-t border-border sm:grid-cols-2">
                {linkouts
                  .filter((l) => l.group === lg)
                  .map((l) => (
                    <li key={l.id} className="flex min-w-0 items-baseline gap-2 border-b border-border py-2">
                      <span className="min-w-0 flex-1 truncate text-[14.5px]">{l.name}</span>
                      <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">
                        {l.country}
                      </span>
                      <a
                        href={l.home}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 text-ink-3 hover:text-[var(--stamp)]"
                        aria-label={`Open ${l.name}`}
                      >
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      <p className="mt-10 max-w-[70ch] text-[12.5px] leading-relaxed text-ink-3">
        Rights statements are read from each collection&apos;s metadata: public domain, open licence,
        reuse with conditions, in copyright, or unclear. They are only as good as the record —
        confirm at the source before publishing.
      </p>
    </div>
  );
}
