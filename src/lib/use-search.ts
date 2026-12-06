"use client";

import { useCallback, useRef, useState } from "react";
import type { ArtItem, SearchResponse, SourceStatus } from "@/lib/art/types";
import { mergeRoundRobin } from "@/lib/art/aggregate";
import { SOURCES } from "@/lib/art/adapters";

export interface SearchState {
  query: string;
  page: number;
  items: ArtItem[];
  statuses: SourceStatus[];
  loading: boolean;
  loadingMore: boolean;
  took: number;
  error: string | null;
  more: boolean;
}

const EMPTY: SearchState = {
  query: "",
  page: 0,
  items: [],
  statuses: [],
  loading: false,
  loadingMore: false,
  took: 0,
  error: null,
  more: false,
};

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timed out")), ms);
    p.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      },
    );
  });
}

/**
 * Search the collections through the server, then retry any source the server
 * was refused from this browser — several collection WAFs let a real browser
 * through where a server is turned away.
 */
export function useSearch() {
  const [state, setState] = useState<SearchState>(EMPTY);
  const bySource = useRef<Map<string, ArtItem[]>>(new Map());
  const runId = useRef(0);
  const queryRef = useRef("");
  const moreLock = useRef(false);
  const seen = useRef<Set<string>>(new Set());
  const MAX_PAGES = 8;

  const rebuild = useCallback(() => {
    const lists = SOURCES.filter((s) => bySource.current.has(s.id)).map(
      (s) => bySource.current.get(s.id) || [],
    );
    return mergeRoundRobin(lists);
  }, []);

  const retryLocally = useCallback(
    async (query: string, page: number, per: number, ids: string[]) => {
      if (!ids.length) return;
      const mod = await import("@/lib/art/adapters");
      const order = new Map(mod.SOURCES.map((s, i) => [s.id, i]));
      const answers = await Promise.all(
        ids.map(async (id) => {
          const source = mod.sourceById(id);
          if (!source?.browserSafe) return null;
          try {
            const res = await withTimeout(source.search(query, page, per), 12000);
            return { id, res };
          } catch {
            return null;
          }
        }),
      );
      const good = answers.filter((a): a is NonNullable<typeof a> => !!a);
      if (!good.length) return;
      good.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
      for (const g of good) {
        const prev = page > 1 ? bySource.current.get(g.id) || [] : [];
        bySource.current.set(g.id, [...prev, ...g.res.items]);
      }
      setState((prev) => {
        const statuses = prev.statuses.map((s) => {
          const hit = good.find((g) => g.id === s.id);
          if (!hit) return s;
          return {
            ...s,
            status: "ok" as const,
            count: hit.res.items.length,
            total: hit.res.total,
            more: hit.res.more,
            error: undefined,
            retryable: false,
          };
        });
        return { ...prev, statuses, items: mergeRoundRobin(
          mod.SOURCES.filter((s) => bySource.current.has(s.id)).map((s) => bySource.current.get(s.id) || []),
        ) };
      });
    },
    [],
  );

  const run = useCallback(
    async (query: string, opts: { page?: number; per?: number; sources?: string[]; append?: boolean } = {}) => {
      const q = query.trim();
      if (!q) return;
      const page = opts.page ?? 1;
      const per = opts.per ?? 12;
      const append = !!opts.append && page > 1;
      if (append && moreLock.current) return;
      const id = ++runId.current;
      if (!append) {
        bySource.current = new Map();
        seen.current = new Set();
        queryRef.current = q;
      } else {
        moreLock.current = true;
      }

      setState((prev) =>
        append
          ? { ...prev, loadingMore: true, error: null }
          : { ...EMPTY, query: q, loading: true, page },
      );

      const params = new URLSearchParams({ q, page: String(page), per: String(per) });
      if (opts.sources?.length) params.set("sources", opts.sources.join(","));

      try {
        const res = await fetch(`/api/search?${params.toString()}`, { cache: "no-store" });
        if (!res.ok) throw new Error(`search failed (${res.status})`);
        const body = (await res.json()) as SearchResponse;
        if (id !== runId.current) return;

        for (const item of body.items) {
          if (seen.current.has(item.uid)) continue;
          seen.current.add(item.uid);
          const list = bySource.current.get(item.source) || [];
          list.push(item);
          bySource.current.set(item.source, list);
        }

        setState((prev) => ({
          ...prev,
          query: q,
          page,
          statuses: append ? mergeStatuses(prev.statuses, body.sources) : body.sources,
          items: rebuild(),
          loading: false,
          loadingMore: false,
          took: body.took,
          more: body.sources.some((s) => s.more) && page < MAX_PAGES,
          error: null,
        }));

        const retry = body.sources.filter((s) => s.status === "err" && s.retryable).map((s) => s.id);
        if (retry.length) void retryLocally(q, page, per, retry);
      } catch (e) {
        if (id !== runId.current) return;
        setState((prev) => ({
          ...prev,
          loading: false,
          loadingMore: false,
          error: (e as Error).message || "search failed",
        }));
      } finally {
        moreLock.current = false;
      }
    },
    [rebuild, retryLocally],
  );

  const loadMore = useCallback(
    (per: number, sources?: string[]) => {
      if (!queryRef.current || state.loading || state.loadingMore) return;
      void run(queryRef.current, { page: state.page + 1, per, sources, append: true });
    },
    [run, state.loading, state.loadingMore, state.page],
  );

  const reset = useCallback(() => {
    moreLock.current = false;
    runId.current++;
    bySource.current = new Map();
    queryRef.current = "";
    setState(EMPTY);
  }, []);

  return { ...state, run, loadMore, reset };
}

function mergeStatuses(prev: SourceStatus[], next: SourceStatus[]): SourceStatus[] {
  const byId = new Map(prev.map((s) => [s.id, s]));
  for (const s of next) {
    const old = byId.get(s.id);
    byId.set(s.id, {
      ...s,
      count: (old?.count || 0) + s.count,
      more: s.more,
    });
  }
  return [...byId.values()];
}
