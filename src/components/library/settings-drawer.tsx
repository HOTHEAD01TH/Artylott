"use client";

import { Drawer } from "@/components/motion/drawer";
import { useLibrary } from "@/lib/store";
import type { CiteStyle } from "@/lib/art/cite";

function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex border border-border-strong">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          aria-pressed={value === o.value}
          className={`flex-1 px-3 py-2 text-[14px] transition-colors first:border-l-0 border-l border-border-strong ${
            value === o.value
              ? "bg-foreground text-background"
              : "text-ink-2 hover:bg-secondary"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SettingsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { prefs, setPrefs, saved, recent, clearSaved, clearRecent } = useLibrary();

  return (
    <Drawer
      open={open}
      onOpenChange={(o) => !o && onClose()}
      ariaLabel="Keys and settings"
      className="w-[min(440px,92vw)] border-l border-border-strong bg-popover p-0"
    >
      <div className="flex h-full flex-col overflow-y-auto">
        <div className="border-b border-border-strong px-6 py-5">
          <p className="label-mono">Artylott · desk settings</p>
          <h2 className="mt-1 font-serif text-[30px] leading-none">Keys &amp; settings</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-ink-3">
            Everything here is kept in this browser. Nothing is sent anywhere except your
            searches, to the collections you leave switched on.
          </p>
        </div>

        <div className="space-y-7 px-6 py-6">
          <section>
            <h3 className="label-mono mb-2">Results</h3>
            <p className="mb-2 text-[14px] text-ink-2">Records asked of each collection, per page.</p>
            <Segmented
              label="Results per source"
              value={String(prefs.perSource)}
              options={[
                { value: "6", label: "6" },
                { value: "12", label: "12" },
                { value: "24", label: "24" },
                { value: "36", label: "36" },
              ]}
              onChange={(v) => setPrefs({ perSource: Number(v) })}
            />
            <p className="mt-3 mb-2 text-[14px] text-ink-2">Plate size on the sheet.</p>
            <Segmented
              label="Density"
              value={prefs.columns}
              options={[
                { value: "roomy", label: "Roomy" },
                { value: "dense", label: "Dense" },
              ]}
              onChange={(v) => setPrefs({ columns: v })}
            />
          </section>

          <section>
            <h3 className="label-mono mb-2">Citation style</h3>
            <Segmented<CiteStyle>
              label="Citation style"
              value={prefs.citation}
              options={[
                { value: "ad", label: "Chicago author-date" },
                { value: "nb", label: "Bibliography" },
              ]}
              onChange={(v) => setPrefs({ citation: v })}
            />
          </section>

          <section>
            <h3 className="label-mono mb-2">Keys</h3>
            <p className="text-[14px] leading-relaxed text-ink-2">
              Smithsonian and Europeana answer on their shared demonstration keys, a few dozen
              searches an hour. For steadier service, set{" "}
              <code className="font-mono text-[13px]">SMITHSONIAN_KEY</code> or{" "}
              <code className="font-mono text-[13px]">EUROPEANA_KEY</code> in the environment
              before starting the app. Harvard Art Museums, DPLA and Te Papa need their own keys
              and open as links on the Sources page until those are added.
            </p>
          </section>

          <section>
            <h3 className="label-mono mb-2">This browser</h3>
            <div className="flex items-center justify-between border-b border-border py-2 text-[14px]">
              <span>Saved plates</span>
              <span className="font-mono text-[13px] text-ink-3">{saved.length}</span>
            </div>
            <div className="flex items-center justify-between border-b border-border py-2 text-[14px]">
              <span>Recent searches</span>
              <span className="font-mono text-[13px] text-ink-3">{recent.length}</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={clearRecent}
                className="border border-border-strong px-3 py-1.5 text-[13.5px] hover:bg-secondary"
              >
                Clear recent searches
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Clear all ${saved.length} saved plates? This cannot be undone.`))
                    clearSaved();
                }}
                className="border border-border-strong px-3 py-1.5 text-[13.5px] text-[var(--stamp)] hover:bg-[var(--stamp-soft)]"
              >
                Clear saved plates
              </button>
            </div>
          </section>
        </div>

        <div className="mt-auto border-t border-border px-6 py-4">
          <p className="text-[12.5px] leading-relaxed text-ink-3">
            Artylott reads open collection APIs. Rights labels come from each source and are only
            as good as its metadata — check the record before you publish.
          </p>
        </div>
      </div>
    </Drawer>
  );
}
