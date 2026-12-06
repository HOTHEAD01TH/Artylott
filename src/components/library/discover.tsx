"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, RotateCw, Search, X } from "lucide-react";
import { InfiniteMasonry } from "@/components/motion/infinite-masonry";
import {
  MultiSelect,
  MultiSelectContent,
  MultiSelectEmpty,
  MultiSelectGroup,
  MultiSelectItem,
  MultiSelectLabel,
  MultiSelectList,
  MultiSelectTrigger,
  MultiSelectValue,
} from "@/components/motion/multi-select";
import { ResultCard, heightFor } from "@/components/library/result-card";
import { RecordPanel } from "@/components/library/record-panel";
import { ZoomViewer } from "@/components/library/zoom-viewer";
import { useSearch } from "@/lib/use-search";
import { useLibrary } from "@/lib/store";
import { rightsPass } from "@/lib/art/rights";
import { SOURCES, SOURCE_GROUPS, sourceById } from "@/lib/art/adapters";
import type { ArtItem } from "@/lib/art/types";

const SUGGESTIONS = [
  "Rembrandt",
  "Hokusai",
  "Hagia Sophia",
  "Chartres Cathedral",
  "Book of Hours",
  "Bauhaus",
  "Mughal painting",
  "daguerreotype",
  "botanical illustration",
  "Piranesi",
];

type SortMode = "mixed" | "source" | "title" | "maker";

export function DiscoverView({
  initialQuery,
  initialSources = [],
}: {
  initialQuery: string;
  initialSources?: string[];
}) {
  const router = useRouter();
  const { prefs, setPrefs, pushRecent, recent } = useLibrary();
  const search = useSearch();
  const [draft, setDraft] = useState(initialQuery);
  const [query, setQuery] = useState(initialQuery);
  const [sources, setSources] = useState<string[]>(initialSources);
  const [sort, setSort] = useState<SortMode>("mixed");
  const [record, setRecord] = useState<ArtItem | null>(null);
  const [zoom, setZoom] = useState<string | null>(null);
  const [showStatus, setShowStatus] = useState(false);
  const started = useRef(false);

  const execute = useCallback(
    async (raw: string) => {
      const q = raw.trim();
      if (!q) return;
      setQuery(q);
      setDraft(q);
      setRecord(null);
      router.replace(`/library?q=${encodeURIComponent(q)}`, { scroll: false });
      await search.run(q, {
        per: prefs.perSource,
        sources: sources.length ? sources : undefined,
      });
    },
    [prefs.perSource, router, search, sources],
  );

  useEffect(() => {
    if (started.current || !initialQuery) return;
    started.current = true;
    void search.run(initialQuery, {
      per: prefs.perSource,
      sources: initialSources.length ? initialSources : undefined,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // changing the collection filter re-asks only those collections
  const lastSources = useRef<string>(initialSources.join(","));
  useEffect(() => {
    const key = sources.join(",");
    if (!query || lastSources.current === key) return;
    lastSources.current = key;
    void search.run(query, {
      per: prefs.perSource,
      sources: sources.length ? sources : undefined,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sources]);

  useEffect(() => {
    if (search.query && !search.loading && search.items.length) {
      pushRecent(search.query, search.items.length);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search.loading]);

  const shown = useMemo(() => {
    const filtered = search.items.filter((i) => rightsPass(i, prefs.rights));
    if (sort === "mixed") return filtered;
    const copy = [...filtered];
    if (sort === "source")
      copy.sort((a, b) => (sourceById(a.source)?.name || a.source).localeCompare(sourceById(b.source)?.name || b.source));
    if (sort === "title") copy.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    if (sort === "maker") copy.sort((a, b) => (a.maker || "").localeCompare(b.maker || ""));
    return copy;
  }, [search.items, prefs.rights, sort]);

  const answering = search.statuses.filter((s) => s.status === "ok").length;
  const failed = search.statuses.filter((s) => s.status === "err").length;

  const loadMore = () => {
    if (!search.more || search.loadingMore) return;
    search.loadMore(prefs.perSource, sources.length ? sources : undefined);
  };

  return (
    <div className="flex h-[calc(100svh-64px)] min-h-0 flex-col">
      {/* the search bar */}
      <div className="border-b border-border-strong px-4 pb-3 pt-4 sm:px-6 lg:px-8">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void execute(draft);
          }}
          className="flex items-stretch gap-2"
          role="search"
        >
          <label className="relative flex min-w-0 flex-1 items-center border border-border-strong bg-card focus-within:border-ink-3">
            <Search className="ml-3 size-4 shrink-0 text-ink-3" aria-hidden="true" />
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="A maker, a place, a subject — searched across every open collection"
              aria-label="Search open collections"
              className="h-11 w-full bg-transparent px-3 text-[15px] outline-none placeholder:text-ink-3"
              dir="auto"
            />
            {draft && (
              <button
                type="button"
                onClick={() => {
                  setDraft("");
                  if (query) void execute("");
                }}
                className="mr-1 grid size-7 place-items-center text-ink-3 hover:text-foreground"
                aria-label="Clear the search"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </label>
          <button
            type="submit"
            disabled={search.loading || !draft.trim()}
            className="inline-flex h-11 items-center gap-2 bg-foreground px-4 text-[15px] font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            {search.loading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <ArrowRight className="size-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">Search</span>
          </button>
        </form>

        {/* filters */}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:pb-1 max-sm:scrollbar-hide">
          <div className="flex shrink-0 items-center gap-2">
            <span className="label-mono">Rights</span>
            <div className="flex border border-border-strong">
              {(
                [
                  ["all", "All"],
                  ["open", "Open to reuse"],
                  ["pd", "Public domain"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setPrefs({ rights: value })}
                  aria-pressed={prefs.rights === value}
                  className={`border-l border-border-strong px-2.5 py-1.5 text-[13.5px] first:border-l-0 ${
                    prefs.rights === value ? "bg-foreground text-background" : "text-ink-2 hover:bg-secondary"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex min-w-[170px] shrink-0 items-center gap-2">
            <span className="label-mono">Source</span>
            <MultiSelect value={sources} onValueChange={setSources} className="w-[220px]">
              <MultiSelectTrigger className="!h-9 !min-h-9 !rounded-none !border !border-border-strong !bg-card !px-2.5 !text-[13.5px]">
                <MultiSelectValue placeholder="Every collection" />
              </MultiSelectTrigger>
              <MultiSelectContent className="!rounded-none !border-border-strong">
                <MultiSelectList ariaLabel="Collections">
                  {SOURCE_GROUPS.map((group) => (
                    <MultiSelectGroup key={group.kind}>
                      <MultiSelectLabel>{group.label}</MultiSelectLabel>
                      {SOURCES.filter((s) => s.kind === group.kind).map((s) => (
                        <MultiSelectItem key={s.id} value={s.id} textValue={s.name}>
                          {s.name}
                        </MultiSelectItem>
                      ))}
                    </MultiSelectGroup>
                  ))}
                  <MultiSelectEmpty>No collection by that name.</MultiSelectEmpty>
                </MultiSelectList>
              </MultiSelectContent>
            </MultiSelect>
            {sources.length > 0 && (
              <button
                type="button"
                onClick={() => setSources([])}
                className="text-[12.5px] text-ink-3 underline underline-offset-2 hover:text-foreground"
              >
                all
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="label-mono">Order</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortMode)}
              className="h-8 border border-border-strong bg-card px-1.5 text-[13.5px] text-ink-2 outline-none"
              aria-label="Result order"
            >
              <option value="mixed">Interleaved</option>
              <option value="source">By collection</option>
              <option value="title">By title</option>
              <option value="maker">By maker</option>
            </select>
          </div>

          <p className="ml-auto font-mono text-[12px] text-ink-3 max-sm:hidden">
            {query ? (
              <>
                {shown.length}
                {search.more ? "+" : ""} plates · {answering}/{search.statuses.length || SOURCES.length} sources
                {search.loading ? " · answering…" : ""}
                {failed ? ` · ${failed} refused` : ""}
              </>
            ) : (
              <>{SOURCES.length} collections live</>
            )}
          </p>
        </div>

        {search.statuses.length > 0 && (
          <div className="mt-1.5">
            <button
              type="button"
              onClick={() => setShowStatus((v) => !v)}
              className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-ink-3 underline decoration-border-strong underline-offset-2 hover:text-foreground"
            >
              {showStatus ? "hide" : "show"} source-by-source answer
            </button>
            {showStatus && (
              <ul className="mt-2 grid grid-cols-1 gap-x-6 border border-border-strong bg-card p-2 sm:grid-cols-2 lg:grid-cols-3">
                {search.statuses.map((s) => {
                  const meta = sourceById(s.id);
                  return (
                    <li
                      key={s.id}
                      className="flex items-baseline gap-2 border-b border-border/60 py-1 text-[13px] last:border-0"
                    >
                      <span
                        className={`mt-0.5 size-1.5 shrink-0 rounded-full ${
                          s.status === "ok" ? "bg-[var(--verdigris)]" : "bg-[var(--stamp)]"
                        }`}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1 truncate">{meta?.name || s.id}</span>
                      <span className="font-mono text-[11.5px] text-ink-3">
                        {s.status === "ok" ? `${s.count}${s.more ? "+" : ""}` : s.error}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* the sheet */}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 pt-5 sm:px-6 lg:px-8">
        {!query && !search.items.length ? (
          <div className="mx-auto max-w-[1100px] py-10">
            <h1 className="max-w-[16ch] font-serif text-[clamp(38px,6vw,72px)] font-extrabold leading-[0.95] tracking-[-0.03em]">
              What are you looking for?
            </h1>
            <p className="mt-4 max-w-[58ch] text-[15px] leading-relaxed text-ink-2">
              {SOURCES.length} collections answer one query at once — the Met, Art Institute,
              Cleveland, the V&amp;A, Rijksmuseum, Wellcome, the Library of Congress, Europeana,
              Japan Search, Wikimedia and more. Every plate carries its rights statement.
            </p>
            {sources.length > 0 && (
              <p className="mt-3 border-l-2 border-[var(--stamp)] pl-3 text-[14px] text-ink-2">
                Restricted to{" "}
                {sources
                  .map((id) => sourceById(id)?.name || id)
                  .join(", ")}
                . <button type="button" onClick={() => setSources([])} className="underline underline-offset-2 hover:text-foreground">Search every collection</button>
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void execute(s)}
                  className="border border-border-strong bg-card px-3 py-1.5 text-[14px] text-ink-2 transition-colors hover:border-ink-3 hover:text-foreground"
                >
                  {s}
                </button>
              ))}
            </div>

            {recent.length > 0 && (
              <div className="mt-10 border-t border-border-strong pt-4">
                <p className="label-mono mb-2">Recent searches</p>
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  {recent.slice(0, 8).map((r) => (
                    <button
                      key={r.query + r.at}
                      type="button"
                      onClick={() => void execute(r.query)}
                      className="group inline-flex items-baseline gap-2 text-[15px] text-ink-2 hover:text-foreground"
                    >
                      <span className="underline decoration-border-strong underline-offset-4">{r.query}</span>
                      <span className="font-mono text-[11px] text-ink-3">{r.count}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : search.loading && !search.items.length ? (
          <SkeletonSheet />
        ) : shown.length === 0 && !search.loading ? (
          <div className="mx-auto max-w-[700px] py-16 text-center">
            <p className="font-serif text-[34px] leading-tight">
              {search.items.length
                ? "Nothing here fits that rights filter."
                : failed === search.statuses.length && search.statuses.length
                  ? "The collections did not answer."
                  : "Nothing came back for that."}
            </p>
            <p className="mx-auto mt-3 max-w-[46ch] text-[15px] leading-relaxed text-ink-2">
              {search.items.length ? (
                <>
                  {search.items.length} plates came back, none under that licence.{" "}
                  <button
                    type="button"
                    onClick={() => setPrefs({ rights: "all" })}
                    className="underline decoration-border-strong underline-offset-2 hover:text-foreground"
                  >
                    Show every licence
                  </button>
                  .
                </>
              ) : (
                "Try a maker, a place, or a medium, or leave a source switched off and search again."
              )}
            </p>
            <button
              type="button"
              onClick={() => void execute(query)}
              className="mt-5 inline-flex items-center gap-2 border border-border-strong px-3 py-1.5 text-[14px] hover:border-ink-3"
            >
              <RotateCw className="size-3.5" aria-hidden="true" /> Ask again
            </button>
          </div>
        ) : (
          <>
            <InfiniteMasonry
              items={shown}
              getItemKey={(item) => item.uid}
              estimateSize={(item) => heightFor(item.uid) + 78}
              renderItem={(item) => (
                <ResultCard
                  item={item}
                  query={query}
                  onOpen={(it) => setRecord(it)}
                  onZoom={(it) => setZoom(it.uid)}
                />
              )}
              onLoadMore={loadMore}
              hasMore={search.more}
              loading={search.loadingMore}
              className="h-full !rounded-none !border-0 !bg-transparent !p-0"
              minColumnWidth={prefs.columns === "dense" ? 176 : 226}
              maxColumns={6}
              gap={prefs.columns === "dense" ? 16 : 24}
              ariaLabel="Search results"
              emptyState={<span />}
              endState={
                <div className="py-10 text-center">
                  <p className="label-mono">
                    End of the sheet · {shown.length} plates ·{" "}
                    <a href="/library/sources" className="underline underline-offset-2 hover:text-foreground">
                      search the link-out collections
                    </a>
                  </p>
                </div>
              }
              renderLoadingItem={() => (
                <div className="animate-pulse">
                  <div className="h-[220px] border border-border bg-mount" />
                  <div className="mt-2 h-3 w-3/4 bg-secondary" />
                  <div className="mt-1 h-2.5 w-1/2 bg-secondary" />
                </div>
              )}
            />
            {search.error && (
              <p className="mt-6 text-center text-[14px] text-[var(--stamp)]">{search.error}</p>
            )}
            {search.loadingMore && (
              <p className="mt-4 text-center font-mono text-[11.5px] uppercase tracking-[0.14em] text-ink-3">
                Asking the collections for more
              </p>
            )}
          </>
        )}
      </div>

      <RecordPanel
        item={record}
        query={query}
        onClose={() => setRecord(null)}
        onZoom={(it) => {
          setRecord(null);
          setZoom(it.uid);
        }}
      />
      <ZoomViewer items={shown} activeId={zoom} onClose={() => setZoom(null)} />
    </div>
  );
}

function SkeletonSheet() {
  return (
    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
      {Array.from({ length: 15 }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div
            className="border border-border bg-mount"
            style={{ height: [196, 224, 252, 280, 308][i % 5] }}
          />
          <div className="mt-2 h-3 w-4/5 bg-secondary" />
          <div className="mt-1 h-2.5 w-1/2 bg-secondary" />
        </div>
      ))}
    </div>
  );
}
