import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { StarOnGitHub } from "@/components/github-star";
import { LandingSearch } from "@/components/landing/search";
import { LandingSections } from "@/components/landing/sections";
import { DeskRecord, HeroPlates, ShowcaseSkeleton } from "@/components/landing/showcase";
import { Marquee } from "@/components/motion/marquee";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { TextReveal } from "@/components/motion/text-reveal";
import { SOURCES, LINKOUTS } from "@/lib/art/adapters";

export const revalidate = 900;

export default function LandingPage() {
  return (
    <div className="min-h-svh bg-background">
      {/* ---- masthead ---- */}
      <header className="sticky top-0 z-40 border-b border-border-strong bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-6 px-5 lg:px-10">
          <Wordmark />
          <nav className="ml-auto hidden items-center gap-7 text-[14.5px] text-ink-2 sm:flex">
            <Link href="/library" className="hover:text-foreground">
              The desk
            </Link>
            <Link href="/library/sources" className="hover:text-foreground">
              Sources
            </Link>
            <a href="#rights" className="hidden hover:text-foreground lg:inline">
              Rights
            </a>
            <a href="#limits" className="hidden hover:text-foreground lg:inline">
              Limits
            </a>
          </nav>
          <div className="ml-auto flex items-center gap-2 sm:ml-0">
            <ThemeSwitcher />
            <span className="hidden sm:block">
              <StarOnGitHub />
            </span>
            <Link
              href="/library"
              className="inline-flex h-9 items-center gap-2 border border-ink/70 bg-foreground px-3.5 text-[14px] font-medium text-background transition-colors hover:bg-[var(--stamp)]"
            >
              Open the desk
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* ---- hero ---- */}
        <section className="mx-auto max-w-[1320px] px-5 pb-10 pt-12 lg:px-10 lg:pt-20">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="min-w-0 lg:col-span-7">
              <TextReveal
                as="h1"
                text={["The open", "collections,", "on one desk."]}
                split="word"
                stagger={0.055}
                className="block font-serif text-[clamp(50px,8vw,104px)] font-extrabold leading-[0.88] tracking-[-0.035em]"
              />
              <p className="sr-only">Artylott: search the open art collections.</p>

              <p className="mt-6 max-w-[56ch] text-[17.5px] leading-[1.58] text-ink-2">
                Artylott asks {SOURCES.length} museum, library and archive APIs at once — the Met to
                Japan Search — and lays the answers on one sheet. Every plate carries its licence, a
                holding institution, and a Chicago citation ready to copy.
              </p>

              <LandingSearch />

              <dl className="mt-9 grid max-w-[560px] grid-cols-2 gap-x-6 gap-y-4 border-t border-border-strong pt-5 sm:grid-cols-4">
                {[
                  [String(SOURCES.length), "live sources"],
                  [String(LINKOUTS.length), "link-outs"],
                  ["5", "rights states"],
                  ["0", "accounts"],
                ].map(([value, label]) => (
                  <div key={label}>
                    <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-3">{label}</dt>
                    <dd className="mt-1 font-serif text-[30px] leading-none">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <Suspense fallback={<ShowcaseSkeleton />}>
                <HeroPlates />
              </Suspense>
            </div>
          </div>
        </section>

        {/* ---- the shelf names ---- */}
        <section aria-label="Collections on the shelf" className="border-y border-border-strong py-3">
          <Marquee speed={46} gap="2.5rem" className="text-[12px] uppercase tracking-[0.18em] text-ink-3">
            {SOURCES.map((s) => (
              <span key={s.id} className="inline-flex items-center gap-2.5 font-mono whitespace-nowrap">
                {s.name}
                <span className="text-[var(--stamp)]" aria-hidden="true">
                  ✳
                </span>
              </span>
            ))}
          </Marquee>
        </section>

        {/* ---- the desk ---- */}
        <section id="desk" className="mx-auto max-w-[1320px] px-5 py-20 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-3">
              <p className="label-mono">01 — The desk</p>
              <h2 className="mt-2 max-w-[12ch] font-serif text-[clamp(30px,3.6vw,44px)] leading-[0.98] tracking-[-0.01em]">
                A record, not just a thumbnail.
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-ink-2">
                Click any plate and the whole record comes with it: who made it, when, in what
                medium, who holds it, the accession number, the rights statement, and a citation in
                Chicago style.
              </p>
            </div>

            <div className="min-w-0 lg:col-span-9">
              <ScrollReveal y={22} blur={6}>
                <Suspense
                  fallback={<div className="h-[420px] animate-pulse border border-border bg-mount" />}
                >
                  <DeskRecord />
                </Suspense>
              </ScrollReveal>
            </div>
          </div>

          <div className="mt-14 grid gap-px border-t border-border-strong pt-8 sm:grid-cols-3 sm:gap-8">
            {[
              ["01", "One sheet, not forty tabs", "Results are interleaved across collections and near-duplicates fold together, so the first screen is variety rather than one museum's catalogue."],
              ["02", "Rights before reuse", "Every record is read into public domain, open licence, conditions, in copyright, or unclear — and you can filter the sheet by any of them."],
              ["03", "Downloads that remember", "The image arrives with its source, rights, and citation in a saved list, so a plate can be traced back years later."],
            ].map(([n, title, body]) => (
              <div key={n} className="py-4">
                <span className="font-mono text-[11.5px] text-[var(--stamp)]">{n}</span>
                <h3 className="mt-1 font-display text-[16px] font-semibold tracking-[-0.01em]">{title}</h3>
                <p className="mt-1.5 max-w-[42ch] text-[14.5px] leading-relaxed text-ink-2">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <LandingSections />
      </main>
    </div>
  );
}
