import { BROWSER_UA, isAllowed } from "@/lib/art/hosts";
import { slug } from "@/lib/art/fetch";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const extFor = (type: string, url: string) => {
  const t = type.toLowerCase();
  if (t.includes("png")) return "png";
  if (t.includes("webp")) return "webp";
  if (t.includes("gif")) return "gif";
  if (t.includes("tif")) return "tif";
  if (t.includes("jp2")) return "jp2";
  if (t.includes("avif")) return "avif";
  if (t.includes("svg")) return "svg";
  const m = /\.(jpe?g|png|tiff?|gif|webp|avif)(?:\?|#|$)/i.exec(url);
  return m ? m[1].toLowerCase().replace("jpeg", "jpg").replace("tiff", "tif") : "jpg";
};

/** Save one image to disk, from hosts Artylott allows. */
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const url = params.get("u") || "";
  const name = params.get("name") || "";
  if (!isAllowed(url)) return new Response("host not allowed", { status: 403 });

  try {
    const upstream = await fetch(url, {
      headers: { "user-agent": BROWSER_UA, accept: "image/*,*/*" },
      cache: "no-store",
    });
    if (!upstream.ok || !upstream.body) return new Response("image unavailable", { status: 502 });
    const type = upstream.headers.get("content-type") || "image/jpeg";
    if (!/^image\//.test(type)) return new Response("not an image", { status: 415 });

    const base = slug(name || "artylott-image", 70);
    const file = `${base}.${extFor(type, url)}`;
    return new Response(upstream.body, {
      headers: {
        "content-type": type,
        "content-disposition": `attachment; filename="${file}"`,
        "cache-control": "no-store",
      },
    });
  } catch {
    return new Response("image unavailable", { status: 502 });
  }
}
