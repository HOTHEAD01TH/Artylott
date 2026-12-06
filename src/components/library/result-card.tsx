"use client";

import { Bookmark, Download, Expand } from "lucide-react";
import { Plate } from "@/components/plate";
import { RightsStamp } from "@/components/rights-stamp";
import { sourceById } from "@/lib/art/adapters";
import { useLibrary } from "@/lib/store";
import { saveImage } from "@/lib/download";
import { useState } from "react";
import type { ArtItem } from "@/lib/art/types";

export function heightFor(uid: string) {
  let h = 0;
  for (let i = 0; i < uid.length; i++) h = (h * 31 + uid.charCodeAt(i)) >>> 0;
  return [196, 224, 252, 280, 308][h % 5];
}

export function ResultCard({
  item,
  query,
  onOpen,
  onZoom,
}: {
  item: ArtItem;
  query?: string;
  onOpen: (item: ArtItem) => void;
  onZoom: (item: ArtItem) => void;
}) {
  const { isSaved, toggleSave } = useLibrary();
  const [downloading, setDownloading] = useState(false);
  const saved = isSaved(item.uid);
  const source = sourceById(item.source);
  const h = heightFor(item.uid);

  return (
    <article className="group relative pb-1">
      <div className="relative border border-border-strong bg-card p-1.5 transition-colors duration-200 group-hover:border-ink-3">
        <button
          type="button"
          onClick={() => onOpen(item)}
          className="block w-full text-left"
          aria-label={`Open record: ${item.title || "untitled"}`}
        >
          <div style={{ height: h }} className="w-full">
            <Plate src={item.thumb} alt={item.title || "Artwork"} className="h-full w-full" />
          </div>
        </button>

        <div className="pointer-events-none absolute inset-x-1.5 top-1.5 flex items-start justify-between gap-2">
          <span className="pointer-events-none bg-background/85 px-1.5 py-0.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-3 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
            {source?.short || source?.name || item.source}
          </span>
          <div className="pointer-events-auto ml-auto flex gap-1 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 max-sm:opacity-100">
            <button
              type="button"
              onClick={() => toggleSave(item, query)}
              aria-label={saved ? "Remove from saved" : "Save this plate"}
              aria-pressed={saved}
              className={`grid size-7 place-items-center border transition-colors ${
                saved
                  ? "border-[var(--stamp)] bg-[var(--stamp)] text-[#fff8ee]"
                  : "border-border-strong bg-card/95 text-ink-2 hover:border-ink-3 hover:text-foreground"
              }`}
            >
              <Bookmark className="size-3.5" fill={saved ? "currentColor" : "none"} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onZoom(item)}
              aria-label="Preview full size"
              className="grid size-7 place-items-center border border-border-strong bg-card/95 text-ink-2 transition-colors hover:border-ink-3 hover:text-foreground"
            >
              <Expand className="size-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={downloading}
              onClick={async () => {
                setDownloading(true);
                try {
                  await saveImage(item, undefined, query);
                } catch {
                  /* opened in a new tab instead */
                } finally {
                  setDownloading(false);
                }
              }}
              aria-label="Download image"
              className="grid size-7 place-items-center border border-border-strong bg-card/95 text-ink-2 transition-colors hover:border-ink-3 hover:text-foreground disabled:opacity-50"
            >
              <Download className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onOpen(item)}
        className="mt-2 block w-full text-left"
      >
        <h3 className="line-clamp-2 font-display text-[15.5px] font-medium leading-[1.28] tracking-[-0.005em] text-foreground">
          {item.title || "Untitled"}
        </h3>
        <p className="mt-0.5 truncate text-[13.5px] text-ink-3">
          {[item.maker, item.date].filter(Boolean).join(", ") || "Maker not recorded"}
        </p>
        <div className="mt-1.5 flex items-center gap-1.5">
          <RightsStamp state={item.rights.state} />
          {item.also?.length ? (
            <span className="truncate font-mono text-[11px] text-ink-3">+{item.also.length}</span>
          ) : null}
        </div>
      </button>
    </article>
  );
}
