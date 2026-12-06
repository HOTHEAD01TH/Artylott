import { rights } from "../rights";
import { arr, clean, first } from "../fetch";
import type { ArtItem, ArtItem as Item, SourceAnswer, SourceKind, KeyDef } from "../types";

export interface Adapter {
  id: string;
  name: string;
  short?: string;
  institution: string;
  kind: SourceKind;
  /** link to the collection's own search page */
  home?: string;
  key?: KeyDef;
  /** CORS-friendly: the browser may retry this source directly when the server is refused */
  browserSafe?: boolean;
  search(q: string, page: number, n: number): Promise<SourceAnswer>;
  resolveFull?(r: Item): Promise<string>;
}

export const enc = encodeURIComponent;

export function rec(o: Partial<ArtItem> & { source: string; id: string }): ArtItem {
  return {
    uid: o.source + ":" + o.id,
    title: "",
    maker: "",
    date: "",
    medium: "",
    kind: "",
    thumb: "",
    full: "",
    link: "",
    institution: "",
    accession: "",
    credit: "",
    rights: rights(""),
    ...o,
  } as ArtItem;
}

/** "Félix Bonfils (French, 1831–1885)" -> "Félix Bonfils" */
export const plainMaker = (s: unknown) =>
  clean(String(s || "").split("\n")[0].replace(/\s*\([^)]*\)\s*/g, " "));

/** "Frederic Edwin Church, American, 1826–1900" -> "Frederic Edwin Church" */
export const siMaker = (s: unknown) => {
  const t = clean(s);
  const parts = t.split(", ");
  return parts.length > 1 &&
    /\d{3,4}|american|british|french|german|italian|lebanese|born|active/i.test(parts.slice(1).join(" "))
    ? parts[0]
    : t;
};

export const titleCase = (s: string) => s.replace(/\b([a-z])/g, (m) => m.toUpperCase());

/** The first image of a IIIF manifest (Presentation 2 or 3) at a given width. */
export async function iiifFirstImage(manifestUrl: string, width = 2000): Promise<string> {
  const { getJSON } = await import("../fetch");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const m: any = await getJSON(manifestUrl);
  const canvas = (m.sequences?.[0]?.canvases || m.items || [])[0];
  if (!canvas) return "";
  const anno = canvas.images?.[0] || canvas.items?.[0]?.items?.[0];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res: any = anno?.resource || anno?.body;
  if (!res) return "";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const svc: any = ([] as any[]).concat(res.service || [])[0];
  const base = svc?.["@id"] || svc?.id;
  return base ? base.replace(/\/$/, "") + "/full/" + width + ",/0/default.jpg" : res["@id"] || res.id || "";
}

export type { ArtItem, SourceAnswer, SourceKind, KeyDef };
export { first, clean, arr };
