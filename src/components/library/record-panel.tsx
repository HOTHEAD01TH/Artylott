"use client";

import { useState } from "react";
import { ArrowUpRight, Copy, X } from "lucide-react";
import { Drawer } from "@/components/motion/drawer";
import { BookmarkButton } from "@/components/motion/bookmark-button";
import { DownloadButton } from "@/components/motion/download-button";
import { Plate } from "@/components/plate";
import { RightsStamp } from "@/components/rights-stamp";
import { RIGHTS } from "@/lib/art/rights";
import { cite } from "@/lib/art/cite";
import { sourceById } from "@/lib/art/adapters";
import { saveImage } from "@/lib/download";
import { useLibrary } from "@/lib/store";
import type { ArtItem } from "@/lib/art/types";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[86px_minmax(0,1fr)] gap-3 border-b border-border py-2 text-[14px]">
      <dt className="pt-px text-ink-3">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}

export function RecordPanel({
  item,
  query,
  onClose,
  onZoom,
}: {
  item: ArtItem | null;
  query?: string;
  onClose: () => void;
  onZoom: (item: ArtItem) => void;
}) {
  const { prefs, setPrefs, isSaved, toggleSave } = useLibrary();
  const [copied, setCopied] = useState(false);
  const source = item ? sourceById(item.source) : undefined;
  const style = prefs.citation;
  const citation = item ? cite(item, style) : null;

  const copyCitation = async () => {
    if (!citation) return;
    try {
      await navigator.clipboard.writeText(citation.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Drawer
      open={!!item}
      onOpenChange={(open) => !open && onClose()}
      ariaLabel="Collection record"
      className="w-[min(520px,100vw)] border-l border-border-strong bg-popover p-0"
    >
      {item && (
        <div className="flex h-full min-h-0 flex-col">
          <div className="flex h-14 shrink-0 items-center gap-3 border-b border-border-strong px-5">
            <span className="label-mono truncate">
              {source?.short || source?.name || item.source}
              {item.accession ? ` · ${item.accession}` : ""}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="ml-auto grid size-8 place-items-center border border-transparent text-ink-3 hover:border-border-strong hover:text-foreground"
              aria-label="Close record"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <button
              type="button"
              onClick={() => onZoom(item)}
              className="group block w-full border-b border-border-strong bg-mount"
              aria-label={`Open ${item.title || "this plate"} full size`}
            >
              <Plate
                src={item.thumb}
                alt={item.title || "Artwork"}
                className="h-[clamp(240px,38vh,420px)] p-4"
                priority
              />
              <span className="label-mono flex items-center justify-center gap-1.5 border-t border-border bg-popover/70 py-1.5 transition-colors group-hover:text-foreground">
                <ArrowUpRight className="size-3" aria-hidden="true" /> open full size
              </span>
            </button>

            <div className="px-5 pb-10 pt-5">
              <h2 className="font-serif text-[clamp(24px,3.4vw,32px)] leading-[1.08] tracking-[-0.01em]">
                {item.title || "Untitled"}
              </h2>
              <p className="mt-1.5 text-[15.5px] text-ink-2">
                {[item.maker, item.date].filter(Boolean).join(", ") || "Maker not recorded"}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <BookmarkButton
                  saved={isSaved(item.uid)}
                  onSavedChange={() => toggleSave(item, query)}
                  showLabel
                  name={item.title || "this plate"}
                  className="!h-9 !rounded-[2px] !border !border-border-strong !bg-card !px-3 !text-[14px]"
                />
                <DownloadButton
                  className="!h-9 !rounded-[2px]"
                  onDownload={(report) => saveImage(item, report, query)}
                />
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 border border-border-strong px-3 text-[14px] text-ink-2 transition-colors hover:border-ink-3 hover:text-foreground"
                >
                  Record at source <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap items-center gap-2 border-y border-border-strong bg-card px-3 py-2.5">
                  <RightsStamp state={item.rights.state} size="md" />
                  <span className="text-[13.5px] leading-snug text-ink-2">{RIGHTS[item.rights.state].note}</span>
                </div>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-3">
                  {item.rights.label}
                  {item.rights.url && (
                    <>
                      {" · "}
                      <a
                        href={item.rights.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-border-strong underline-offset-2 hover:text-foreground"
                      >
                        rights statement
                      </a>
                    </>
                  )}
                  {item.credit ? ` · ${item.credit}` : ""}
                </p>
              </div>

              <dl className="mt-5">
                <Row label="Date">{item.date || "—"}</Row>
                <Row label="Medium">{item.medium || "—"}</Row>
                <Row label="Type">{item.kind || "—"}</Row>
                <Row label="Held by">{item.institution || "—"}</Row>
                {item.accession && <Row label="Number">{item.accession}</Row>}
                {item.also?.length ? (
                  <Row label="Also at">
                    {item.also.map((id) => sourceById(id)?.short || sourceById(id)?.name || id).join(", ")}
                  </Row>
                ) : null}
              </dl>

              <section className="mt-6">
                <div className="mb-2 flex items-center gap-2">
                  <h3 className="label-mono">Citation</h3>
                  <div className="ml-auto flex border border-border-strong">
                    {(
                      [
                        ["ad", "Author-date"],
                        ["nb", "Bibliography"],
                      ] as const
                    ).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setPrefs({ citation: value })}
                        aria-pressed={style === value}
                        className={`px-2 py-1 text-[12px] ${
                          style === value ? "bg-foreground text-background" : "text-ink-2 hover:bg-secondary"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="border border-border-strong bg-card p-3">
                  <p
                    className="break-words text-[14.5px] leading-relaxed [overflow-wrap:anywhere]"
                    dangerouslySetInnerHTML={{ __html: citation!.html }}
                  />
                  <button
                    type="button"
                    onClick={copyCitation}
                    className="mt-2 inline-flex items-center gap-1.5 text-[13px] text-ink-2 hover:text-foreground"
                  >
                    <Copy className="size-3" aria-hidden="true" />
                    {copied ? "Copied to clipboard" : "Copy citation"}
                  </button>
                </div>
              </section>

              <p className="mt-5 text-[12.5px] leading-relaxed text-ink-3">
                Rights labels are read from what {source?.short || source?.name || "the source"} publishes;
                the record at the source has the final word.
              </p>
            </div>
          </div>
        </div>
      )}
    </Drawer>
  );
}
