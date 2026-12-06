import { SOURCES, sourceById } from "./adapters";
import { slug } from "./fetch";
import type { ArtItem, SearchResponse, SourceStatus } from "./types";

export interface RunOptions {
  query: string;
  page: number;
  perSource: number;
  only?: string[];
  timeoutMs?: number;
}

function timeout<T>(p: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(label + " timed out")), ms);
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

/** Round-robin across sources so no single collection floods the sheet. */
export function mergeRoundRobin(lists: ArtItem[][]): ArtItem[] {
  const out: ArtItem[] = [];
  const seen = new Map<string, ArtItem>();
  const max = Math.max(0, ...lists.map((l) => l.length));
  for (let i = 0; i < max; i++) {
    for (const list of lists) {
      const item = list[i];
      if (!item) continue;
      const key = [slug(item.title, 60), slug(item.maker, 24), slug(item.date, 12)].join("|");
      const hit = seen.get(key);
      if (hit && hit.source !== item.source && item.title) {
        hit.also = hit.also || [];
        if (!hit.also.includes(item.source)) hit.also.push(item.source);
        continue;
      }
      seen.set(key, item);
      out.push(item);
    }
  }
  return out;
}

export async function runSearch({ query, page, perSource, only, timeoutMs = 16000 }: RunOptions): Promise<SearchResponse> {
  const t0 = Date.now();
  const picked = SOURCES.filter((s) => !only?.length || only.includes(s.id));

  const answers = await Promise.all(
    picked.map(async (source) => {
      const start = Date.now();
      try {
        const res = await timeout(source.search(query, page, perSource), timeoutMs, source.name);
        const status: SourceStatus = {
          id: source.id,
          status: "ok",
          count: res.items.length,
          total: res.total,
          more: res.more,
          ms: Date.now() - start,
        };
        return { source, items: res.items, status };
      } catch (e) {
        const err = e as Error & { status?: number };
        const status: SourceStatus = {
          id: source.id,
          status: "err",
          count: 0,
          total: 0,
          more: false,
          ms: Date.now() - start,
          error: err.message || "failed",
          retryable: /blocked|rate limited|timed out/i.test(err.message || ""),
        };
        return { source, items: [] as ArtItem[], status };
      }
    }),
  );

  const ordered = SOURCES.filter((s) => picked.includes(s)).map(
    (s) => answers.find((a) => a.source.id === s.id)!,
  );

  return {
    query,
    page,
    items: mergeRoundRobin(ordered.map((a) => a.items)),
    sources: ordered.map((a) => a.status),
    took: Date.now() - t0,
  };
}

/** The larger image for a record, when the source knows one later. */
export async function resolveFull(item: ArtItem): Promise<string> {
  if (item.full) return item.full;
  const source = sourceById(item.source);
  if (source?.resolveFull) {
    try {
      return await source.resolveFull(item);
    } catch {
      return item.thumb;
    }
  }
  return item.thumb;
}

export { SOURCES };
