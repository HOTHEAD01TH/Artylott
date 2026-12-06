import type { Rights, RightsState } from "./types";

export const RIGHTS: Record<
  RightsState,
  { label: string; short: string; tag: string; note: string }
> = {
  pd: {
    label: "public domain",
    short: "PD",
    tag: "Public domain",
    note: "Free to use and adapt, no permission needed.",
  },
  open: {
    label: "open licence",
    short: "CC",
    tag: "Open licence",
    note: "Reusable under a Creative Commons or similar licence; credit the maker.",
  },
  cond: {
    label: "reuse with conditions",
    short: "NC",
    tag: "Conditions",
    note: "Non-commercial, share-alike or institutional terms apply.",
  },
  reserved: {
    label: "in copyright",
    short: "©",
    tag: "In copyright",
    note: "Look but do not reuse without permission from the rights holder.",
  },
  unknown: {
    label: "rights unclear",
    short: "?",
    tag: "Rights unclear",
    note: "The source does not say. Check the record before publishing.",
  },
};

export const RIGHTS_ORDER: RightsState[] = ["pd", "open", "cond", "reserved", "unknown"];

/** Fold whatever a source publishes into one of five states. */
export function rights(text?: string | null, labelOverride?: string, url?: string): Rights {
  const t = String(text || "").toLowerCase();
  let state: RightsState = "unknown";
  if (!t) state = "unknown";
  else if (/noc-(nc|cr|oklr)/.test(t)) state = "cond";
  else if (/publicdomain|public domain|\bpdm\b|\bcc0\b|cc-0|nkc|noc-|no known copyright|no copyright|\bpd\b/.test(t))
    state = "pd";
  else if (/(by-nc|by-nd|-nc-|-nd\b|\bnc\b|non-?commercial|v&a terms)/.test(t)) state = "cond";
  else if (/licenses\/by|cc[- ]by|\bcc-by|\bogl\b|open government/.test(t)) state = "open";
  else if (/\binc\b|incopyright|in copyright|copyrighted|rights reserved|all rights|\binc-/.test(t))
    state = "reserved";
  return {
    state,
    label: labelOverride || RIGHTS[state].label,
    url: url || (/^https?:\/\//.test(text || "") ? (text as string) : ""),
  };
}

export function rightsPass(item: ArtItemLike, mode: "all" | "open" | "pd"): boolean {
  if (mode === "pd") return item.rights.state === "pd";
  if (mode === "open") return item.rights.state === "pd" || item.rights.state === "open";
  return true;
}

type ArtItemLike = { rights: Rights };
