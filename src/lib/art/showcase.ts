import { runSearch } from "./aggregate";
import type { ArtItem } from "./types";

let cache: { at: number; items: ArtItem[] } | null = null;
let pending: Promise<ArtItem[]> | null = null;
const TTL = 30 * 60 * 1000;

async function load(): Promise<ArtItem[]> {
  try {
    const res = await runSearch({
      query: "painting",
      page: 1,
      perSource: 2,
      only: ["met", "cma", "vam", "commons", "mia", "princeton"],
      timeoutMs: 7000,
    });
    const items = res.items
      .filter((i) => i.thumb && (i.rights.state === "pd" || i.rights.state === "open"))
      .slice(0, 8);
    if (items.length) cache = { at: Date.now(), items };
    return items.length ? items : cache?.items || [];
  } catch {
    return cache?.items || [];
  }
}

/**
 * A few real plates for the front page, pulled from the same live search the
 * desk uses. Cached for half an hour; if every collection is asleep the page
 * simply shows the typographic version.
 */
export function getShowcase(): Promise<ArtItem[]> {
  if (cache && Date.now() - cache.at < TTL) return Promise.resolve(cache.items);
  if (pending) return pending;
  pending = load().finally(() => {
    pending = null;
  });
  return pending;
}
