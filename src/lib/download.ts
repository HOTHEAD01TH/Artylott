"use client";

import type { ArtItem } from "@/lib/art/types";
import { slug } from "@/lib/art/fetch";

/** Some sources only know their largest image after a second call. */
export async function resolveFull(item: ArtItem): Promise<string> {
  if (item.full) return item.full;
  try {
    const mod = await import("@/lib/art/adapters");
    const source = mod.sourceById(item.source);
    if (source?.resolveFull) return await source.resolveFull(item);
  } catch {
    /* fall back to the thumbnail */
  }
  return item.thumb;
}

export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function nameFor(item: ArtItem) {
  return `${item.source}-${slug(item.title || "untitled", 60)}`;
}

export async function saveImage(
  item: ArtItem,
  onProgress?: (progress: number) => void,
  query?: string,
): Promise<void> {
  const url = await resolveFull(item);
  const res = await fetch(
    `/api/download?u=${encodeURIComponent(url)}&name=${encodeURIComponent(nameFor(item))}`,
    { cache: "no-store" },
  );
  if (!res.ok) {
    // the host refused the relay: let the browser try the image itself
    window.open(url, "_blank", "noopener");
    throw new Error("the host would not release the file; it opened in a new tab");
  }

  const total = Number(res.headers.get("content-length") || 0);
  const name = `${nameFor(item)}.jpg`;
  const type = res.headers.get("content-type") || "image/jpeg";
  const disposition = res.headers.get("content-disposition") || "";
  const match = /filename="([^"]+)"/.exec(disposition);
  const filename = match?.[1] || name;

  if (!res.body) {
    saveBlob(await res.blob(), filename);
    onProgress?.(1);
    return;
  }

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.byteLength;
    if (total) onProgress?.(Math.min(0.96, received / total));
    else onProgress?.(0.6);
  }
  onProgress?.(1);
  saveBlob(new Blob(chunks as BlobPart[], { type }), filename);

  if (query !== undefined) {
    try {
      const log = JSON.parse(localStorage.getItem("artylott.downloads.v1") || "[]") as unknown[];
      localStorage.setItem(
        "artylott.downloads.v1",
        JSON.stringify([{ uid: item.uid, at: new Date().toISOString() }, ...log].slice(0, 100)),
      );
    } catch {
      /* ignore */
    }
  }
}

export function extFor(type: string, url: string) {
  const t = (type || "").toLowerCase();
  if (t.includes("png")) return "png";
  if (t.includes("webp")) return "webp";
  if (t.includes("gif")) return "gif";
  if (t.includes("tif")) return "tif";
  if (t.includes("jp2")) return "jp2";
  if (t.includes("avif")) return "avif";
  const m = /\.(jpe?g|png|tiff?|gif|webp|avif)(?:\?|#|$)/i.exec(url || "");
  return m ? m[1].toLowerCase().replace("jpeg", "jpg").replace("tiff", "tif") : "jpg";
}

export function saveFile(content: string, filename: string, type = "application/json") {
  saveBlob(new Blob([content], { type }), filename);
}
