"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ArtItem } from "@/lib/art/types";
import type { CiteStyle } from "@/lib/art/cite";

export interface SavedItem extends ArtItem {
  savedAt: string;
  savedQuery?: string;
}

export interface RecentSearch {
  query: string;
  at: string;
  count: number;
}

export interface Prefs {
  perSource: number;
  citation: CiteStyle;
  rights: "all" | "open" | "pd";
  off: string[];
  columns: "dense" | "roomy";
}

const KEYS = {
  saved: "artylott.saved.v1",
  recent: "artylott.recent.v1",
  prefs: "artylott.prefs.v1",
};

const DEFAULT_PREFS: Prefs = {
  perSource: 12,
  citation: "ad",
  rights: "all",
  off: [],
  columns: "roomy",
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...(JSON.parse(raw) as object) } as T;
  } catch {
    return fallback;
  }
}

function readList<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

interface StoreValue {
  hydrated: boolean;
  saved: SavedItem[];
  isSaved: (uid: string) => boolean;
  toggleSave: (item: ArtItem, query?: string) => boolean;
  removeSaved: (uid: string) => void;
  clearSaved: () => void;
  recent: RecentSearch[];
  pushRecent: (query: string, count: number) => void;
  clearRecent: () => void;
  prefs: Prefs;
  setPrefs: (patch: Partial<Prefs>) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function LibraryProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [saved, setSaved] = useState<SavedItem[]>([]);
  const [recent, setRecent] = useState<RecentSearch[]>([]);
  const [prefs, setPrefsState] = useState<Prefs>(DEFAULT_PREFS);

  // Browser storage is read after mount so the server and first client render
  // agree; there is no external store to subscribe to.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSaved(readList<SavedItem>(KEYS.saved));
    setRecent(readList<RecentSearch>(KEYS.recent));
    setPrefsState(read<Prefs>(KEYS.prefs, DEFAULT_PREFS));
    setHydrated(true);
  }, []);

  const persistSaved = useCallback((next: SavedItem[]) => {
    setSaved(next);
    try {
      window.localStorage.setItem(KEYS.saved, JSON.stringify(next));
    } catch {
      /* storage full or blocked: keep it in memory */
    }
  }, []);

  const isSaved = useCallback((uid: string) => saved.some((s) => s.uid === uid), [saved]);

  const toggleSave = useCallback(
    (item: ArtItem, query?: string) => {
      const exists = saved.some((s) => s.uid === item.uid);
      persistSaved(
        exists
          ? saved.filter((s) => s.uid !== item.uid)
          : [{ ...item, savedAt: new Date().toISOString(), savedQuery: query }, ...saved],
      );
      return !exists;
    },
    [saved, persistSaved],
  );

  const removeSaved = useCallback(
    (uid: string) => persistSaved(saved.filter((s) => s.uid !== uid)),
    [saved, persistSaved],
  );

  const clearSaved = useCallback(() => persistSaved([]), [persistSaved]);

  const pushRecent = useCallback((query: string, count: number) => {
    setRecent((prev) => {
      const next = [
        { query, count, at: new Date().toISOString() },
        ...prev.filter((r) => r.query.toLowerCase() !== query.toLowerCase()),
      ].slice(0, 24);
      try {
        window.localStorage.setItem(KEYS.recent, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const clearRecent = useCallback(() => {
    setRecent([]);
    try {
      window.localStorage.removeItem(KEYS.recent);
    } catch {
      /* ignore */
    }
  }, []);

  const setPrefs = useCallback((patch: Partial<Prefs>) => {
    setPrefsState((prev) => {
      const next = { ...prev, ...patch };
      try {
        window.localStorage.setItem(KEYS.prefs, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      hydrated,
      saved,
      isSaved,
      toggleSave,
      removeSaved,
      clearSaved,
      recent,
      pushRecent,
      clearRecent,
      prefs,
      setPrefs,
    }),
    [hydrated, saved, isSaved, toggleSave, removeSaved, clearSaved, recent, pushRecent, clearRecent, prefs, setPrefs],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useLibrary(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useLibrary must be used inside LibraryProvider");
  return ctx;
}
