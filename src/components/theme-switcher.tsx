"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Palette } from "lucide-react";

export interface ThemeDef {
  id: string;
  name: string;
  note: string;
  bg: string;
  fg: string;
  accent: string;
  dark?: boolean;
}

export const THEMES: ThemeDef[] = [
  { id: "paper", name: "Paper", note: "Warm cream · vermilion", bg: "#f5f0e5", fg: "#17150f", accent: "#b32b12" },
  { id: "linen", name: "Linen", note: "Cool cream · cobalt", bg: "#f2f1ea", fg: "#14171c", accent: "#1f3fa8" },
  { id: "slate", name: "Slate", note: "Gallery grey · oxblood", bg: "#e8eaed", fg: "#14181d", accent: "#a3172f" },
  { id: "ink", name: "Ink", note: "Midnight · ember", bg: "#12110d", fg: "#f7f2e6", accent: "#e8937a", dark: true },
  { id: "nocturne", name: "Nocturne", note: "Deep blue · gold", bg: "#0f131a", fg: "#eef1f5", accent: "#e8b34a", dark: true },
];

function apply(theme: ThemeDef) {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme.id);
  root.classList.toggle("dark", !!theme.dark);
}

export function ThemeSwitcher({ compact = false }: { compact?: boolean }) {
  const [themeId, setThemeId] = useState("paper");
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // The boot script in the document head has already applied the saved theme;
  // this only syncs the control to it.
  useEffect(() => {
    const saved = document.documentElement.getAttribute("data-theme") || "paper";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setThemeId(THEMES.some((t) => t.id === saved) ? saved : "paper");
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const def = THEMES.find((t) => t.id === themeId) || THEMES[0];
    apply(def);
    try {
      window.localStorage.setItem("artylott.theme", def.id);
    } catch {
      /* storage blocked */
    }
  }, [themeId, ready]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = THEMES.find((t) => t.id === themeId) || THEMES[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Colour theme: ${current.name}`}
        className="inline-flex h-9 items-center gap-1.5 border border-border-strong bg-card px-2 text-[13.5px] text-ink-2 transition-colors hover:border-ink-3 hover:text-foreground"
      >
        <Palette className="size-3.5" aria-hidden="true" />
        {!compact && <span className="hidden sm:inline">{current.name}</span>}
        <ChevronDown className="size-3 opacity-70" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Colour theme"
          className="absolute right-0 z-50 mt-2 w-[248px] border border-border-strong bg-popover p-1 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.45)] max-sm:fixed max-sm:inset-x-3 max-sm:top-[64px] max-sm:mt-0 max-sm:w-auto"
        >
          <p className="px-2 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-3">
            Colour theme
          </p>
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="menuitemradio"
              aria-checked={t.id === themeId}
              onClick={() => {
                setThemeId(t.id);
                setOpen(false);
              }}
              className={`flex w-full items-center gap-2.5 px-2 py-2 text-left transition-colors ${
                t.id === themeId ? "bg-secondary" : "hover:bg-secondary"
              }`}
            >
              <span
                className="flex h-7 w-9 shrink-0 items-center justify-center gap-[3px] border border-black/15"
                style={{ background: t.bg }}
                aria-hidden="true"
              >
                <span className="block size-2.5" style={{ background: t.fg }} />
                <span className="block size-2.5" style={{ background: t.accent }} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14.5px] font-medium leading-tight text-foreground">{t.name}</span>
                <span className="block truncate text-[12.5px] leading-tight text-ink-3">{t.note}</span>
              </span>
              {t.id === themeId && <Check className="size-3.5 shrink-0 text-[var(--stamp)]" aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
