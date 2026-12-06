"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Archive, ClipboardCopy, FileJson, FolderOpen } from "lucide-react";
import { Plate } from "@/components/plate";
import { RightsStamp } from "@/components/rights-stamp";
import { RecordPanel } from "@/components/library/record-panel";
import { ZoomViewer } from "@/components/library/zoom-viewer";
import { useLibrary } from "@/lib/store";
import { cite } from "@/lib/art/cite";
import { sourceById } from "@/lib/art/adapters";
import { extFor, nameFor, resolveFull, saveBlob, saveFile, saveImage } from "@/lib/download";
import { sha256, zip, type ZipFile } from "@/lib/zip";
import { rightsPass } from "@/lib/art/rights";
import type { ArtItem } from "@/lib/art/types";

export function SavedView() {
  const { saved, removeSaved, clearSaved, prefs, hydrated } = useLibrary();
  const [filter, setFilter] = useState("");
  const [rights, setRights] = useState<"all" | "open" | "pd">("all");
  const [record, setRecord] = useState<ArtItem | null>(null);
  const [zoom, setZoom] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const list = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return saved.filter((item) => {
      if (!rightsPass(item, rights)) return false;
      if (!q) return true;
      return [item.title, item.maker, item.date, item.institution, sourceById(item.source)?.name]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [saved, filter, rights]);

  const exportList = () => {
    const payload = {
      tool: "Artylott",
      kind: "saved-plates",
      version: 1,
      exported: new Date().toISOString(),
      citationStyle: prefs.citation === "nb" ? "Chicago notes-bibliography" : "Chicago author-date",
      count: list.length,
      items: list.map((item) => ({
        title: item.title,
        maker: item.maker,
        date: item.date,
        medium: item.medium,
        institution: item.institution,
        accession: item.accession,
        source: sourceById(item.source)?.name || item.source,
        record: item.link,
        image: item.full || item.thumb,
        rights: item.rights,
        savedAt: item.savedAt,
        citation: cite(item, prefs.citation).text,
      })),
    };
    saveFile(JSON.stringify(payload, null, 2), `artylott-saved-${new Date().toISOString().slice(0, 10)}.json`);
  };

  const downloadSet = async () => {
    if (!list.length || busy) return;
    if (list.length > 40 && !confirm(`Fetch and pack ${list.length} images? This takes a while.`)) return;
    const files: ZipFile[] = [];
    const entries: Record<string, unknown>[] = [];
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      setBusy(`Fetching ${i + 1} of ${list.length}`);
      const base = {
        title: item.title,
        maker: item.maker,
        date: item.date,
        medium: item.medium,
        institution: item.institution,
        accession: item.accession,
        credit: item.credit,
        source: sourceById(item.source)?.name || item.source,
        record: item.link,
        rights: item.rights,
        citation: cite(item, prefs.citation).text,
        saved: item.savedAt,
      };
      let url = item.full || item.thumb;
      try {
        url = await resolveFull(item);
      } catch {
        /* the thumbnail will have to do */
      }
      try {
        const res = await fetch(
          `/api/download?u=${encodeURIComponent(url)}&name=${encodeURIComponent(nameFor(item))}`,
          { cache: "no-store" },
        );
        if (!res.ok) throw new Error(`the host answered ${res.status}`);
        const bytes = new Uint8Array(await res.arrayBuffer());
        const type = res.headers.get("content-type") || "image/jpeg";
        const file = `images/${nameFor(item)}.${extFor(type, url)}`;
        files.push({ name: file, data: bytes });
        entries.push({
          ...base,
          file,
          sha256: await sha256(bytes),
          bytes: bytes.length,
          content_type: type,
          image_url: url,
          retrieved: new Date().toISOString(),
        });
      } catch {
        entries.push({
          ...base,
          file: null,
          image_url: url,
          retrieved: null,
          note: "the host refused a page download; open image_url to save it",
        });
      }
    }

    const got = entries.filter((e) => e.file).length;
    const manifest = {
      tool: "Artylott",
      kind: "saved-plates-set",
      version: 1,
      created: new Date().toISOString(),
      note: "sha256 is of the bytes as received from image_url when retrieved. Rights labels are read from each source's metadata; confirm at the record before reuse.",
      citation_style: prefs.citation === "nb" ? "Chicago notes-bibliography" : "Chicago author-date",
      count: entries.length,
      fetched: got,
      items: entries,
    };
    const encoder = new TextEncoder();
    files.push({ name: "manifest.json", data: encoder.encode(JSON.stringify(manifest, null, 2)) });
    files.push({
      name: "citations.txt",
      data: encoder.encode(entries.map((e) => String(e.citation)).join("\n\n") + "\n"),
    });
    saveBlob(zip(files), `artylott-set-${new Date().toISOString().slice(0, 10)}.zip`);
    setBusy(null);
  };

  const copyAll = async () => {
    const text = list.map((item) => cite(item, prefs.citation).text).join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <div className="px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border-strong pb-4">
        <div>
          <p className="label-mono">Your shelf</p>
          <h1 className="mt-1 font-serif text-[clamp(30px,4vw,44px)] leading-none tracking-[-0.01em]">
            Saved plates
          </h1>
          <p className="mt-2 max-w-[60ch] text-[14.5px] text-ink-2">
            Kept in this browser only, with their sources and rights. Cite them, download them, or
            export the list with the metadata intact.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copyAll}
            disabled={!list.length}
            className="inline-flex items-center gap-1.5 border border-border-strong px-2.5 py-1.5 text-[13.5px] hover:border-ink-3 disabled:opacity-40"
          >
            <ClipboardCopy className="size-3.5" aria-hidden="true" /> Copy citations
          </button>
          <button
            type="button"
            onClick={downloadSet}
            disabled={!list.length || !!busy}
            className="inline-flex items-center gap-1.5 border border-border-strong px-2.5 py-1.5 text-[13.5px] hover:border-ink-3 disabled:opacity-40"
          >
            <Archive className="size-3.5" aria-hidden="true" />
            {busy ?? "Download set (.zip)"}
          </button>
          <button
            type="button"
            onClick={exportList}
            disabled={!list.length}
            className="inline-flex items-center gap-1.5 border border-border-strong px-2.5 py-1.5 text-[13.5px] hover:border-ink-3 disabled:opacity-40"
          >
            <FileJson className="size-3.5" aria-hidden="true" /> Export list
          </button>
          <button
            type="button"
            onClick={() => {
              if (saved.length && confirm(`Clear all ${saved.length} saved plates? This cannot be undone.`))
                clearSaved();
            }}
            disabled={!saved.length}
            className="border border-border-strong px-2.5 py-1.5 text-[13.5px] text-[var(--stamp)] hover:border-[var(--stamp)] disabled:opacity-40"
          >
            Clear all
          </button>
        </div>
      </div>

      {saved.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by maker, title, collection…"
            className="h-8 w-full max-w-[320px] border border-border-strong bg-card px-2.5 text-[13.5px] outline-none placeholder:text-ink-3 focus:border-ink-3"
            aria-label="Filter saved plates"
          />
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
                onClick={() => setRights(value)}
                aria-pressed={rights === value}
                className={`border-l border-border-strong px-2.5 py-1.5 text-[13px] first:border-l-0 ${
                  rights === value ? "bg-foreground text-background" : "text-ink-2 hover:bg-secondary"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="ml-auto font-mono text-[12px] text-ink-3">
            {list.length} of {saved.length}
          </span>
        </div>
      )}

      {!hydrated ? (
        <p className="py-24 text-center font-mono text-[12px] uppercase tracking-[0.14em] text-ink-3">
          Opening your shelf…
        </p>
      ) : saved.length === 0 ? (
        <div className="mx-auto max-w-[560px] py-24 text-center">
          <FolderOpen className="mx-auto size-6 text-ink-3" aria-hidden="true" />
          <p className="mt-4 font-serif text-[32px] leading-tight">Nothing saved yet.</p>
          <p className="mt-2 text-[15px] text-ink-2">
            Press the bookmark on any plate while you search; it waits here for you, with its
            licence and citation.
          </p>
          <Link
            href="/library"
            className="mt-5 inline-flex items-center gap-2 bg-foreground px-3.5 py-2 text-[14px] text-background"
          >
            Start searching
          </Link>
        </div>
      ) : (
        <div className="mt-5 columns-2 gap-5 md:columns-3 xl:columns-4 [&>*]:mb-5 [&>*]:break-inside-avoid">
          {list.map((item) => (
            <article key={item.uid} className="group">
              <div className="border border-border-strong bg-card p-1.5 transition-colors group-hover:border-ink-3">
                <button
                  type="button"
                  onClick={() => setRecord(item)}
                  className="block w-full"
                  aria-label={`Open record: ${item.title}`}
                >
                  <Plate
                    src={item.thumb}
                    alt={item.title || "Artwork"}
                    className="w-full"
                    imgClassName="!h-auto !max-h-[360px]"
                  />
                </button>
              </div>
              <div className="mt-2 flex items-start gap-2">
                <button
                  type="button"
                  onClick={() => setRecord(item)}
                  className="min-w-0 flex-1 text-left"
                >
                  <h3 className="line-clamp-2 font-display text-[15px] font-medium leading-snug">
                    {item.title || "Untitled"}
                  </h3>
                  <p className="truncate text-[13px] text-ink-3">
                    {[item.maker, item.date].filter(Boolean).join(", ") || "Maker not recorded"}
                  </p>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <RightsStamp state={item.rights.state} />
                    <span className="truncate font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                      {sourceById(item.source)?.short || item.source}
                    </span>
                  </div>
                </button>
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await saveImage(item);
                      } catch {
                        /* opened in a new tab */
                      }
                    }}
                    className="grid size-7 place-items-center border border-border-strong text-ink-2 hover:border-ink-3 hover:text-foreground"
                    aria-label="Download image"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSaved(item.uid)}
                    className="grid size-7 place-items-center border border-border-strong text-ink-3 hover:border-[var(--stamp)] hover:text-[var(--stamp)]"
                    aria-label="Remove from saved"
                  >
                    ×
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <RecordPanel item={record} onClose={() => setRecord(null)} onZoom={(it) => { setRecord(null); setZoom(it.uid); }} />
      <ZoomViewer items={list} activeId={zoom} onClose={() => setZoom(null)} />
    </div>
  );
}
