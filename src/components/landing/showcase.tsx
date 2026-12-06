import { Plate } from "@/components/plate";
import { RightsStamp } from "@/components/rights-stamp";
import { getShowcase } from "@/lib/art/showcase";
import { cite } from "@/lib/art/cite";

export function ShowcaseSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 pt-3">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className={i === 1 || i === 3 ? "translate-y-4" : ""}>
          <div className="animate-pulse border border-border bg-mount" style={{ height: 152 }} />
          <div className="mt-1.5 h-2.5 w-4/5 bg-secondary" />
        </div>
      ))}
    </div>
  );
}

export async function HeroPlates() {
  const plates = await getShowcase();
  if (!plates.length) {
    return (
      <div className="border border-border-strong">
        <div className="border-b border-border-strong px-4 py-3">
          <p className="label-mono">The shelf, while it wakes</p>
        </div>
        <ul>
          {[
            ["Public domain", "free to use"],
            ["Open licence", "credit the maker"],
            ["Conditions", "non-commercial, share-alike"],
            ["In copyright", "look, do not reuse"],
            ["Unclear", "check the record"],
          ].map(([a, b]) => (
            <li key={a} className="flex items-baseline justify-between border-b border-border px-4 py-3 last:border-0">
              <span className="font-display text-[15px]">{a}</span>
              <span className="font-mono text-[11.5px] uppercase tracking-[0.1em] text-ink-3">{b}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="flex items-baseline justify-between border-b border-border-strong pb-1.5">
        <span className="label-mono">From the live search</span>
        <span className="font-mono text-[11px] text-ink-3">{plates.length} plates</span>
      </div>
      <div className="grid grid-cols-2 gap-3 pt-3">
        {plates.slice(0, 4).map((item, i) => (
          <figure key={item.uid} className={i === 1 || i === 3 ? "translate-y-4" : ""}>
            <div className="border border-border-strong bg-card p-1">
              <Plate
                src={item.thumb}
                alt={item.title || "Artwork"}
                className="h-[clamp(120px,15vw,176px)] w-full"
                priority={i < 2}
              />
            </div>
            <figcaption className="mt-1.5">
              <p className="truncate font-display text-[12.5px] leading-tight text-ink-2">
                {item.title || "Untitled"}
              </p>
              <p className="truncate font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-3">
                {item.maker || "maker unknown"} · {item.date || "n.d."}
              </p>
              <div className="mt-1">
                <RightsStamp state={item.rights.state} />
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-8 text-[12px] leading-relaxed text-ink-3">
        Live results from the same search the desk runs, shown unretouched. No stock photography, no
        generated images.
      </p>
    </div>
  );
}

export async function DeskRecord() {
  const [lead] = await getShowcase();
  if (!lead) {
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        {["Maker, date, medium", "Holding institution and number", "Rights and citation"].map((t) => (
          <div key={t} className="border border-border-strong p-5">
            <p className="font-display text-[15px]">{t}</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-ink-3">
              Delivered with every plate from every collection, in the same shape.
            </p>
          </div>
        ))}
      </div>
    );
  }

  const citation = cite(lead, "ad").text;

  return (
    <div className="min-w-0 overflow-hidden border border-border-strong bg-card">
      <div className="grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div className="border-b border-border-strong bg-mount p-4 md:border-b-0 md:border-r">
          <Plate src={lead.thumb} alt={lead.title || "Artwork"} className="h-[clamp(240px,32vw,380px)] w-full" />
          <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">
            {lead.institution || "Open collection"} · {lead.source.toUpperCase()}
          </p>
        </div>
        <div className="flex min-w-0 flex-col p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="label-mono">Record</span>
            <RightsStamp state={lead.rights.state} size="md" />
          </div>
          <h3 className="mt-3 break-words font-serif text-[clamp(24px,2.6vw,32px)] leading-[1.04]">
            {lead.title || "Untitled"}
          </h3>
          <p className="mt-1 break-words text-[15px] text-ink-2">
            {[lead.maker, lead.date].filter(Boolean).join(", ")}
          </p>
          <dl className="mt-4 text-[13.5px]">
            {[
              ["Medium", lead.medium || "—"],
              ["Held by", lead.institution || "—"],
              ["Number", lead.accession || "—"],
              ["Licence", lead.rights.label],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[72px_minmax(0,1fr)] gap-2 border-b border-border py-1.5">
                <dt className="text-ink-3">{k}</dt>
                <dd className="break-words">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 min-w-0 border border-border-strong bg-background p-3">
            <p className="label-mono mb-1">Chicago author-date</p>
            <p className="line-clamp-3 break-words text-[13px] leading-relaxed text-ink-2 [overflow-wrap:anywhere]">
              {citation}
            </p>
          </div>
          <a
            href={`/library?q=${encodeURIComponent(lead.maker || "painting")}`}
            className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[13.5px] underline decoration-border-strong underline-offset-4 hover:text-[var(--stamp)]"
          >
            Open this search on the desk <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </div>
  );
}
