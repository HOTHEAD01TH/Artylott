import { BROWSER_UA, isAllowed } from "@/lib/art/hosts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Relay an image from an allowed collection host, for hosts that refuse hotlinks. */
export async function GET(req: Request) {
  const url = new URL(req.url).searchParams.get("u") || "";
  if (!isAllowed(url)) return new Response("host not allowed", { status: 403 });

  try {
    const upstream = await fetch(url, {
      headers: { "user-agent": BROWSER_UA, accept: "image/*,*/*" },
      cache: "no-store",
    });
    if (!upstream.ok || !upstream.body)
      return new Response("image unavailable", { status: 502 });

    const type = upstream.headers.get("content-type") || "image/jpeg";
    if (!/^image\//.test(type)) return new Response("not an image", { status: 415 });

    return new Response(upstream.body, {
      headers: {
        "content-type": type,
        "cache-control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    });
  } catch {
    return new Response("image unavailable", { status: 502 });
  }
}
