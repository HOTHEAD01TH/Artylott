import type { ArtItem } from "./types";

const CORPORATE =
  /\b(unknown|anonymous|studio|company|co\.|inc\.|ltd|workshop|factory|manufactur|school of|society|department|bureau|press|museum|library|agency|corporation|foundation|&)\b/i;
const RTL = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/;

export function invertName(name: string, alreadyInverted?: boolean): string {
  const n = (name || "").replace(/\s+/g, " ").trim();
  if (!n || alreadyInverted || n.includes(",") || CORPORATE.test(n) || RTL.test(n)) return n;
  const parts = n.split(" ");
  if (parts.length < 2) return n;
  const particles = /^(van|von|de|der|den|da|di|du|la|le|del|al|el|ibn|bin|ter|ten)$/i;
  let k = parts.length - 1;
  while (k > 1 && particles.test(parts[k - 1])) k--;
  return parts.slice(k).join(" ") + ", " + parts.slice(0, k).join(" ");
}

const dot = (s: string) => (s && !/[.?!]$/.test(s) ? s + "." : s);
const cap = (s: string) => String(s || "").replace(/^([a-z])/, (m) => m.toUpperCase());

export type CiteStyle = "ad" | "nb";

/** Chicago author-date (default) or notes-bibliography. */
export function cite(r: ArtItem, style: CiteStyle = "ad"): { text: string; html: string } {
  const maker = r.maker ? invertName(r.maker, r.makerInverted) : "";
  const date = cap(r.date) || "n.d.";
  const title = r.title || "Untitled";
  const where = [r.institution, r.accession].filter(Boolean).join(", ");
  const tail = [r.medium && dot(r.medium), where && dot(where), r.link].filter(Boolean) as string[];
  let head: string[];
  if (style === "nb") {
    head = maker
      ? [dot(maker), "\u00a7" + dot(title) + "\u00a7", dot(cap(r.date))]
      : ["\u00a7" + dot(title) + "\u00a7", dot(cap(r.date))];
  } else {
    head = maker
      ? [dot(maker), dot(date), "\u00a7" + dot(title) + "\u00a7"]
      : ["\u00a7" + dot(title) + "\u00a7", dot(date)];
  }
  const parts = head.concat(tail).filter((x) => x && x !== ".");
  const raw = parts.join(" ");
  const escaped = raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return {
    text: raw.replace(/\u00a7/g, ""),
    html: escaped.replace(/\u00a7([^\u00a7]*)\u00a7/g, "<i>$1</i>"),
  };
}
