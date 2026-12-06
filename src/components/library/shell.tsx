"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Bookmark,
  Compass,
  History,
  LibraryBig,
  Search,
  Settings2,
  PanelLeft,
  Sparkles,
} from "lucide-react";
import {
  AnimatedSidebar,
  AnimatedSidebarClose,
  AnimatedSidebarContent,
  AnimatedSidebarFooter,
  AnimatedSidebarGroup,
  AnimatedSidebarGroupContent,
  AnimatedSidebarGroupLabel,
  AnimatedSidebarHeader,
  AnimatedSidebarInset,
  AnimatedSidebarMenu,
  AnimatedSidebarMenuButton,
  AnimatedSidebarMenuItem,
  AnimatedSidebarProvider,
  AnimatedSidebarRail,
  AnimatedSidebarTrigger,
} from "@/components/motion/animated-sidebar";
import { CommandPalette, type CommandItem } from "@/components/motion/command-palette";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { StarOnGitHub } from "@/components/github-star";
import { Wordmark, Mark } from "@/components/brand";
import { SettingsDrawer } from "@/components/library/settings-drawer";
import { useLibrary } from "@/lib/store";
import { SOURCES, SOURCE_GROUPS, LINKOUTS } from "@/lib/art/adapters";

const TITLES: Record<string, string> = {
  "/library": "Search",
  "/library/saved": "Saved plates",
  "/library/recent": "Recent searches",
  "/library/sources": "Sources",
};

const SUGGESTIONS = [
  "Rembrandt",
  "Hokusai",
  "Hagia Sophia",
  "Book of Hours",
  "Bauhaus",
  "daguerreotype",
  "Mughal painting",
  "botanical illustration",
];

export function LibraryShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { saved } = useLibrary();
  const [settings, setSettings] = useState(false);
  const [palette, setPalette] = useState(false);

  const commands = useMemo<CommandItem[]>(() => {
    const nav: CommandItem[] = [
      { id: "go-search", label: "Search the collections", group: "Go", icon: Compass, onSelect: () => router.push("/library") },
      { id: "go-saved", label: `Saved plates${saved.length ? ` (${saved.length})` : ""}`, group: "Go", icon: Bookmark, onSelect: () => router.push("/library/saved") },
      { id: "go-recent", label: "Recent searches", group: "Go", icon: History, onSelect: () => router.push("/library/recent") },
      { id: "go-sources", label: "All sources", group: "Go", icon: LibraryBig, onSelect: () => router.push("/library/sources") },
      { id: "open-settings", label: "Keys & settings", group: "Go", icon: Settings2, onSelect: () => setSettings(true) },
    ];
    const searches: CommandItem[] = SUGGESTIONS.map((s) => ({
      id: "q-" + s.toLowerCase(),
      label: s,
      hint: "search",
      group: "Try a search",
      icon: Search,
      keywords: [s],
      onSelect: () => router.push(`/library?q=${encodeURIComponent(s)}`),
    }));
    return [...nav, ...searches];
  }, [router, saved.length]);

  const nav = [
    { href: "/library", label: "Search", icon: Compass, badge: undefined },
    {
      href: "/library/saved",
      label: "Saved",
      icon: Bookmark,
      badge: saved.length ? String(saved.length) : undefined,
    },
    { href: "/library/recent", label: "Recent", icon: History, badge: undefined },
    { href: "/library/sources", label: "Sources", icon: LibraryBig, badge: undefined },
  ];

  const title = TITLES[pathname] ?? "Search";

  return (
    <>
      <AnimatedSidebarProvider className="flex min-h-svh w-full">
        <AnimatedSidebar
          ariaLabel="Artylott"
          collapsible="icon"
          panelClassName="border-r border-border-strong"
          style={{ "--sidebar-width": "248px" } as React.CSSProperties}
        >
          <AnimatedSidebarHeader className="pl-[26px] pr-4 pt-4 pb-4">
            <div className="flex min-h-9 items-center gap-2 overflow-hidden">
              <Wordmark href="/library" />
              <AnimatedSidebarClose className="ml-auto text-ink-3 hover:bg-secondary md:hidden">
                <span className="text-sm">Close</span>
              </AnimatedSidebarClose>
            </div>
          </AnimatedSidebarHeader>

          <AnimatedSidebarContent className="px-2">
            <AnimatedSidebarGroup>
              <AnimatedSidebarGroupLabel className="label-mono px-2">The desk</AnimatedSidebarGroupLabel>
              <AnimatedSidebarGroupContent>
                <AnimatedSidebarMenu>
                  {nav.map(({ href, label, icon: Icon, badge }) => (
                    <AnimatedSidebarMenuItem key={href}>
                      <AnimatedSidebarMenuButton
                        href={href}
                        isActive={pathname === href}
                        icon={<Icon className="size-4" aria-hidden="true" />}
                        badge={badge}
                      >
                        {label}
                      </AnimatedSidebarMenuButton>
                    </AnimatedSidebarMenuItem>
                  ))}
                </AnimatedSidebarMenu>
              </AnimatedSidebarGroupContent>
            </AnimatedSidebarGroup>

            <AnimatedSidebarGroup className="mt-4">
              <AnimatedSidebarGroupLabel className="label-mono px-2">On the shelf</AnimatedSidebarGroupLabel>
              <AnimatedSidebarGroupContent>
                <AnimatedSidebarMenu>
                  {SOURCE_GROUPS.map((g) => (
                    <AnimatedSidebarMenuItem key={g.kind}>
                      <AnimatedSidebarMenuButton
                        href={`/library/sources?group=${g.kind}`}
                        icon={<span className="font-mono text-[11px] uppercase tracking-wider">{g.label.slice(0, 2)}</span>}
                        badge={String(SOURCES.filter((s) => s.kind === g.kind).length)}
                      >
                        {g.label}
                      </AnimatedSidebarMenuButton>
                    </AnimatedSidebarMenuItem>
                  ))}
                </AnimatedSidebarMenu>
              </AnimatedSidebarGroupContent>
            </AnimatedSidebarGroup>
          </AnimatedSidebarContent>

          <AnimatedSidebarFooter className="border-t border-border p-3">
            <div className="px-1 pb-2 font-mono text-[11px] leading-relaxed text-ink-3">
              {SOURCES.length} live · {LINKOUTS.length} link-outs
            </div>
            <AnimatedSidebarMenu>
              <AnimatedSidebarMenuItem>
                <AnimatedSidebarMenuButton
                  onSelect={() => setSettings(true)}
                  icon={<Settings2 className="size-4" aria-hidden="true" />}
                >
                  Keys &amp; settings
                </AnimatedSidebarMenuButton>
              </AnimatedSidebarMenuItem>
            </AnimatedSidebarMenu>
          </AnimatedSidebarFooter>

          <AnimatedSidebarRail />
        </AnimatedSidebar>

        <AnimatedSidebarInset className="min-w-0 bg-background">
          <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border-strong bg-background/92 px-4 backdrop-blur-md sm:px-6">
            <AnimatedSidebarTrigger className="text-ink-2 hover:bg-secondary">
              <PanelLeft className="size-4" aria-hidden="true" />
            </AnimatedSidebarTrigger>
            <div className="hidden h-5 w-px bg-border-strong sm:block" />
            <p className="font-display text-[15px] font-medium tracking-[-0.01em]">{title}</p>

            <div className="ml-auto flex items-center gap-2">
              <StarOnGitHub size="sm" />
              <ThemeSwitcher compact />
              <button
                type="button"
                onClick={() => setPalette(true)}
                className="hidden items-center gap-2 border border-border-strong px-2.5 py-1.5 text-[13.5px] text-ink-2 transition-colors hover:border-ink-3 hover:text-foreground sm:flex"
              >
                <Search className="size-3.5" aria-hidden="true" />
                Jump to
                <kbd className="ml-1 rounded-[2px] bg-secondary px-1 py-px font-mono text-[11px] text-ink-3">⌘K</kbd>
              </button>
              <Link
                href="/library/saved"
                className="flex items-center gap-1.5 border border-border-strong px-2.5 py-1.5 text-[13.5px] transition-colors hover:border-ink-3"
                aria-label={`Saved plates: ${saved.length}`}
              >
                <Bookmark className="size-3.5" aria-hidden="true" />
                <span className="font-mono text-[12.5px] tabular-nums">{saved.length}</span>
              </Link>
            </div>
          </header>

          {children}
        </AnimatedSidebarInset>
      </AnimatedSidebarProvider>

      <SettingsDrawer open={settings} onClose={() => setSettings(false)} />
      <CommandPalette
        items={commands}
        open={palette}
        onOpenChange={setPalette}
        placeholder="Jump to a view or try a search…"
      />
      <div className="sr-only">
        <Mark />
        <Sparkles />
      </div>
    </>
  );
}
