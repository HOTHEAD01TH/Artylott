import { NextResponse } from "next/server";
import { runSearch } from "@/lib/art/aggregate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Small cache so paging back and repeating a search stays instant. */
type Cached = { at: number; body: Awaited<ReturnType<typeof runSearch>> };
const cache = new Map<string, Cached>();
const TTL = 90_000;

export async function GET(req: Request) {
  const url = new URL(req.url);
  const query = (url.searchParams.get("q") || "").trim();
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const perSource = Math.min(40, Math.max(4, Number(url.searchParams.get("per") || 12)));
  const only = (url.searchParams.get("sources") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (!query) return NextResponse.json({ error: "a query is required" }, { status: 400 });

  const key = [query.toLowerCase(), page, perSource, only.sort().join(",")].join("|");
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) {
    return NextResponse.json(hit.body, { headers: { "x-artylott-cache": "hit" } });
  }

  try {
    const body = await runSearch({ query, page, perSource, only });
    cache.set(key, { at: Date.now(), body });
    if (cache.size > 120) {
      const oldest = [...cache.entries()].sort((a, b) => a[1].at - b[1].at)[0];
      if (oldest) cache.delete(oldest[0]);
    }
    return NextResponse.json(body, { headers: { "x-artylott-cache": "miss" } });
  } catch {
    return NextResponse.json({ error: "search failed" }, { status: 500 });
  }
}
