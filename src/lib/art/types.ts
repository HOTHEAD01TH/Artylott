/** The one shape every collection is folded into. */

export type RightsState = "pd" | "open" | "cond" | "reserved" | "unknown";

export interface Rights {
  state: RightsState;
  label: string;
  url: string;
}

export interface ArtItem {
  /** source + ":" + source id, unique on the sheet */
  uid: string;
  source: string;
  id: string;
  title: string;
  maker: string;
  makerInverted?: boolean;
  date: string;
  medium: string;
  kind: string;
  thumb: string;
  full: string;
  link: string;
  institution: string;
  accession: string;
  credit: string;
  rights: Rights;
  /** IIIF manifest or image service to resolve a larger image later */
  iiif?: string;
  /** true when the full image is larger than the thumbnail but unknown */
  also?: string[];
}

export interface SourceAnswer {
  items: ArtItem[];
  total: number;
  more: boolean;
  /** totals are a guess (Yale LUX reports none) */
  estimate?: boolean;
}

export type SourceKind = "museum" | "library" | "aggregator" | "commons";

export interface SourceStatus {
  id: string;
  status: "ok" | "err";
  count: number;
  total: number;
  more: boolean;
  ms: number;
  error?: string;
  /** the request was refused (WAF / rate limit) — a browser may still get through */
  retryable?: boolean;
}

export interface SearchResponse {
  query: string;
  page: number;
  items: ArtItem[];
  sources: SourceStatus[];
  took: number;
}

export interface KeyDef {
  name: string;
  fallback?: string;
  required?: boolean;
  help: string;
  note: string;
}
