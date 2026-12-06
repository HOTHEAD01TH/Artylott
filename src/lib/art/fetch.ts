/** Small fetch helpers shared by the server route and the browser retry. */

export class FetchBlocked extends Error {
  status: number;
  constructor(status: number) {
    super(status === 429 ? "rate limited" : `blocked (${status})`);
    this.status = status;
    this.name = "FetchBlocked";
  }
}

const UA = "Artylott/1.0 (open collections explorer; +https://artylott.local)";

export async function getJSON<T = unknown>(
  url: string,
  opts: { headers?: Record<string, string>; timeout?: number } = {},
): Promise<T> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), opts.timeout ?? 14000);
  try {
    const res = await fetch(url, {
      signal: ctl.signal,
      headers: {
        accept: "application/json, */*",
        "user-agent": UA,
        ...(opts.headers || {}),
      },
      credentials: "omit",
      cache: "no-store",
    });
    if (!res.ok) {
      if (res.status === 401 || res.status === 403 || res.status === 429 || res.status === 202)
        throw new FetchBlocked(res.status);
      throw new Error(`error ${res.status}`);
    }
    return (await res.json()) as T;
  } catch (e) {
    if (e instanceof FetchBlocked) throw e;
    if ((e as Error).name === "AbortError") throw new Error("timed out");
    if (e instanceof TypeError) throw new Error("blocked or offline");
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

/** Run async tasks with a concurrency ceiling. */
export async function pool<T, R>(
  items: T[],
  n: number,
  fn: (item: T, i: number) => Promise<R>,
): Promise<(R | null)[]> {
  const out: (R | null)[] = new Array(items.length).fill(null);
  let i = 0;
  const work = async () => {
    while (i < items.length) {
      const k = i++;
      try {
        out[k] = await fn(items[k], k);
      } catch {
        out[k] = null;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, work));
  return out;
}

export const first = (v: unknown): string => {
  if (Array.isArray(v)) {
    const hit = v.find((x) => x != null && x !== "");
    return hit == null ? "" : String(hit);
  }
  return v == null ? "" : String(v);
};

export const clean = (s: unknown): string =>
  String(s == null ? "" : s)
    .replace(/\s+/g, " ")
    .trim();

export function stripHtml(s: unknown): string {
  return clean(String(s || "").replace(/<[^>]*>/g, " "));
}

export const arr = <T,>(v: T | T[] | null | undefined): T[] =>
  v == null ? [] : Array.isArray(v) ? v : [v];

export const slug = (s: string, n = 48) =>
  (String(s || "untitled")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, n) || "untitled");
