import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { RIGHTS, RIGHTS_ORDER } from "@/lib/art/rights";
import { SOURCES, SOURCE_GROUPS, SOURCE_FACTS, LINKOUTS } from "@/lib/art/adapters";
import { ScrollReveal } from "@/components/motion/scroll-reveal";

const STATE_COLOR: Record<string, string> = {
  pd: "bg-[var(--verdigris)]",
  open: "bg-[var(--verdigris)]",
  cond: "bg-[var(--ochre)]",
  reserved: "bg-[var(--stamp)]",
  unknown: "bg-[var(--ink-3)]",
};

export function LandingSections() {
  return (
    <>
      {/* ---- rights ---- */}
      <section id="rights" className="border-t border-border-strong bg-secondary/40">
        <div className="mx-auto max-w-[1320px] px-5 py-20 lg:px-10">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="label-mono">02 — Rights</p>
              <h2 className="mt-2 max-w-[14ch] font-serif text-[clamp(32px,4.4vw,56px)] leading-[0.96] tracking-[-0.015em]">
                Five states of reuse.
              </h2>
            </div>
            <p className="max-w-[62ch] self-end text-[15.5px] leading-relaxed text-ink-2 lg:col-span-8">
              A licence is not one thing. Every collection phrases its terms differently, so
              Artylott folds them into five states, stated on every plate and filterable on the
              sheet. The label is only as good as the metadata: the record at the source always has
              the final word.
            </p>
          </div>

          <ScrollReveal className="mt-10 grid gap-px border-t border-border-strong sm:grid-cols-2 lg:grid-cols-5" y={16} blur={4}>
            {RIGHTS_ORDER.map((state) => (
              <div key={state} className="border-b border-border py-5 pr-4 lg:border-b-0 lg:border-r lg:pl-4 lg:first:pl-0 lg:last:border-r-0">
                <span className={`block h-[3px] w-8 ${STATE_COLOR[state]}`} aria-hidden="true" />
                <h3 className="mt-3 font-display text-[15px] font-semibold">{RIGHTS[state].tag}</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">{RIGHTS[state].note}</p>
              </div>
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* ---- the shelf ---- */}
      <section id="shelf" className="border-t border-border-strong">
        <div className="mx-auto max-w-[1320px] px-5 py-20 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="label-mono">03 — The shelf</p>
              <h2 className="mt-2 max-w-[12ch] font-serif text-[clamp(32px,4.4vw,56px)] leading-[0.96] tracking-[-0.015em]">
                Who is answering.
              </h2>
              <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-ink-2">
                {SOURCES.length} collections are searched by Artylott itself. A further{" "}
                {LINKOUTS.length} — the Getty, the National Gallery of Art, the British Museum, Gallica,
                JSTOR and more — have no API a page may call, so the desk carries your query over and
                opens them in a new tab.
              </p>
              <Link
                href="/library/sources"
                className="mt-6 inline-flex items-center gap-2 border border-ink/70 px-3.5 py-2 text-[14px] font-medium transition-colors hover:bg-foreground hover:text-background"
              >
                See all sources
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
              <p className="mt-4 font-mono text-[11px] uppercase leading-relaxed tracking-[0.12em] text-ink-3">
                Smithsonian and Europeana run on shared demonstration keys.
                <br />
                Set your own before a long session.
              </p>
            </div>

            <div className="grid gap-8 sm:grid-cols-2 lg:col-span-8">
              {SOURCE_GROUPS.map((group) => (
                <div key={group.kind}>
                  <div className="border-b border-border-strong pb-1.5">
                    <h3 className="font-display text-[14.5px] font-semibold">{group.label}</h3>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-3">
                      {group.note}
                    </p>
                  </div>
                  <ul className="mt-1">
                    {SOURCES.filter((s) => s.kind === group.kind).map((s) => (
                      <li key={s.id} className="flex items-baseline gap-2 border-b border-border py-1.5">
                        <span className="min-w-0 flex-1 truncate text-[14px] text-ink-2">{s.name}</span>
                        <span className="shrink-0 font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-3">
                          {SOURCE_FACTS[s.id]?.country}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---- limits ---- */}
      <section id="limits" className="border-t border-border-strong bg-secondary/40">
        <div className="mx-auto max-w-[1320px] px-5 py-20 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="label-mono">04 — Limits</p>
              <h2 className="mt-2 max-w-[12ch] font-serif text-[clamp(32px,4.4vw,56px)] leading-[0.96] tracking-[-0.015em]">
                What it will not do.
              </h2>
            </div>
            <div className="lg:col-span-8">
              {[
                ["It will not make images.", "Every plate is a file served by the collection that holds it. Nothing is generated, upscaled, or invented, and no stock photography fills a gap."],
                ["It will not keep your searches.", "Queries go from your browser to this app's server, then to the collections you left switched on. Saved plates and history sit in this browser alone; there is no account."],
                ["It will not call a rights statement true.", "The five states are read mechanically from each source's metadata. A museum's own record is the authority, and the desk links to it on every plate."],
              ].map(([title, body], i) => (
                <div key={title} className="grid grid-cols-[34px_minmax(0,1fr)] gap-4 border-b border-border-strong py-5 first:pt-0">
                  <span className="font-mono text-[11.5px] text-[var(--stamp)]">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="font-display text-[16.5px] font-semibold tracking-[-0.01em]">{title}</h3>
                    <p className="mt-1.5 max-w-[64ch] text-[14.5px] leading-relaxed text-ink-2">{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---- the call ---- */}
      <section className="bg-[#17150f] text-[#f5f0e5]">
        <div className="mx-auto max-w-[1320px] px-5 py-20 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[#a09884]">
                No account · no tracking · no generated images
              </p>
              <h2 className="mt-4 max-w-[20ch] font-serif text-[clamp(40px,6.4vw,84px)] leading-[0.9] tracking-[-0.02em]">
                Go and look at something real.
              </h2>
            </div>
            <div className="lg:col-span-4 lg:justify-self-end">
              <Link
                href="/library"
                className="inline-flex h-12 items-center gap-3 bg-[#f5f0e5] px-6 text-[15px] font-medium text-[#17150f] transition-colors hover:bg-[var(--stamp)] hover:text-[#f5f0e5]"
              >
                Open the desk
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---- colophon ---- */}
      <footer className="border-t border-border-strong">
        <div className="mx-auto max-w-[1320px] px-5 py-12 lg:px-10">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <Wordmark />
              <p className="mt-3 max-w-[30ch] text-[13px] leading-relaxed text-ink-3">
                A search desk for open museum, library and archive collections. Built from public
                APIs, with their terms respected.
              </p>
            </div>
            <div>
              <p className="label-mono mb-2">The desk</p>
              <ul className="space-y-1 text-[13.5px] text-ink-2">
                <li><Link href="/library" className="hover:text-foreground">Search</Link></li>
                <li><Link href="/library/saved" className="hover:text-foreground">Saved plates</Link></li>
                <li><Link href="/library/recent" className="hover:text-foreground">Recent searches</Link></li>
                <li><Link href="/library/sources" className="hover:text-foreground">Sources</Link></li>
              </ul>
            </div>
            <div>
              <p className="label-mono mb-2">A note on rights</p>
              <p className="text-[13px] leading-relaxed text-ink-3">
                Images belong to the institutions that hold them. Artylott shows what each source
                publishes about reuse; it does not grant permission. Confirm at the record before
                publishing.
              </p>
            </div>
          </div>
          <p className="mt-10 border-t border-border pt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-3">
            Artylott · a reading room for open collections · {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </>
  );
}
