import { getJSON, first, clean } from "../fetch";
import { rights } from "../rights";
import { rec, arr, enc, iiifFirstImage, type Adapter } from "./shared";

/* eslint-disable @typescript-eslint/no-explicit-any */

const europeana: Adapter = {
  id: "europeana",
  name: "Europeana",
  institution: "",
  kind: "aggregator",
  home: "https://www.europeana.eu/en/search",
  browserSafe: true,
  key: {
    name: "Europeana API key",
    fallback: "api2demo",
    help: "https://pro.europeana.eu/page/get-api",
    note: "Works on the public demo key; a personal key is steadier.",
  },
  async search(q, page, n) {
    const key = process.env.EUROPEANA_KEY || "api2demo";
    const d = await getJSON<any>(
      `https://api.europeana.eu/record/v2/search.json?query=${enc(q)}&qf=TYPE:IMAGE&media=true&rows=${n}&start=${
        (page - 1) * n + 1
      }&wskey=${enc(key)}`,
    );
    const items = (d.items || [])
      .filter((o: any) => o.edmPreview)
      .map((o: any) => {
        const maker =
          (o.dcCreator || [])
            .filter((c: string) => !/^#|^http/.test(c))
            .map((c: string) => c.replace(/\s*\([^)]*\)\s*$/, ""))[0] || "";
        const holder = first(o.dataProvider);
        return rec({
          source: "europeana",
          id: String(o.id),
          title: first(o.title),
          maker,
          date: first(o.year),
          kind: o.type,
          thumb: first(o.edmPreview),
          full: first(o.edmIsShownBy) || first(o.edmPreview),
          link: String(o.guid || "").split("?")[0],
          institution: holder ? holder + " (via Europeana)" : "Europeana",
          accession: o.id,
          credit: holder,
          rights: rights(first(o.rights), undefined, first(o.rights)),
        });
      });
    const total = d.totalResults || 0;
    return { items, total, more: page * n < Math.min(total, 1000) };
  },
};

const jps: Adapter = {
  id: "jps",
  name: "Japan Search",
  institution: "",
  kind: "aggregator",
  home: "https://jpsearch.go.jp/",
  browserSafe: true,
  async search(q, page, n) {
    const d = await getJSON<any>(
      `https://jpsearch.go.jp/api/item/search/jps-cross?keyword=${enc(q)}&size=${n}&from=${
        (page - 1) * n
      }&f-contents=thumb`,
    );
    const map: Record<string, string> = { pdm: "pd", cc0: "pd", ccby: "open", ccbysa: "open", incr: "reserved" };
    const items = (d.list || [])
      .map((x: any) => {
        const c = x.common || {};
        const thumb = arr<string>(c.thumbnailUrl)[0];
        if (!thumb) return null;
        const code = String(c.contentsRightsType || "").toLowerCase();
        const state = map[code] || (/nc|nd|noncom|edu/.test(code) ? "cond" : "unknown");
        return rec({
          source: "jps",
          id: String(x.id),
          title: c.title,
          maker: arr<string>(c.contributor)[0] || "",
          date:
            arr<string>(c.temporal).filter((t) => /\d{3,4}/.test(t)).pop() ||
            arr<string>(c.temporal)[0] ||
            "",
          kind: arr<string>(c.category)[0] || "",
          thumb,
          full: c.iiifUrl ? "" : thumb,
          iiif: c.iiifUrl || "",
          link: c.linkUrl || `https://jpsearch.go.jp/item/${x.id}`,
          institution: (c.ownerOrg ? String(c.ownerOrg).toUpperCase() + " " : "") + "(via Japan Search)",
          accession: x.id,
          rights: {
            state: state as any,
            label: code ? "Japan Search rights code: " + code : "rights unclear",
            url: "",
          },
        });
      })
      .filter(Boolean) as ReturnType<typeof rec>[];
    return { items, total: d.hit || 0, more: page * n < (d.hit || 0) };
  },
  async resolveFull(r) {
    return (r.iiif && (await iiifFirstImage(r.iiif, 2400))) || r.thumb;
  },
};

/* ---------- K-samsök: XML inside JSON, parsed without a DOM ---------- */
const strip = (s: string) =>
  clean(s.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">"));

function tagText(xml: string, local: string): string {
  const re = new RegExp(`<(?:[\\w.-]+:)?${local}\\b[^>]*>([\\s\\S]*?)</(?:[\\w.-]+:)?${local}>`, "i");
  const m = re.exec(xml);
  return m ? strip(m[1]) : "";
}

function attrText(attrs: string, name: string): string {
  const m = new RegExp(`${name}\\s*=\\s*"([^"]*)"`, "i").exec(attrs);
  return m ? m[1] : "";
}

function xmlTags(xml: string, local: string): { attrs: string; text: string }[] {
  const re = new RegExp(`<(?:[\\w.-]+:)?${local}\\b([^>]*)>([\\s\\S]*?)</(?:[\\w.-]+:)?${local}>`, "gi");
  return [...xml.matchAll(re)].map((m) => ({ attrs: m[1], text: strip(m[2]) }));
}

const ksamsok: Adapter = {
  id: "ksamsok",
  name: "K-samsök (Sweden)",
  short: "K-samsök",
  institution: "",
  kind: "aggregator",
  home: "https://www.kringla.nu/",
  browserSafe: true,
  async search(q, page, n) {
    const query = `text="${q.replace(/"/g, "")}" and thumbnailExists=j`;
    const d = await getJSON<any>(
      `https://kulturarvsdata.se/ksamsok/api?method=search&hitsPerPage=${n}&startRecord=${
        (page - 1) * n + 1
      }&query=${enc(query)}&x-api=test`,
      { headers: { Accept: "application/json" } },
    );
    const res = d.result || {};
    const pk = (o: any, local: string) => {
      const k = Object.keys(o || {}).find((key) => key.endsWith(":" + local));
      return k ? o[k] : undefined;
    };
    const val = (v: any): string =>
      v && typeof v === "object" ? v["@value"] || v["@id"] || "" : v || "";
    const items = arr<any>(res.records)
      .map((r: any) => {
        const graph = arr<any>(r.record?.["@graph"]);
        const ent = graph.find((x: any) => pk(x, "presentation")) || {};
        const xml = val(pk(ent, "presentation"));
        if (!xml) return null;
        const srcs = xmlTags(xml, "src");
        const src = (type: string) => srcs.find((s) => attrText(s.attrs, "type") === type)?.text || "";
        const thumb = src("lowres") || src("thumbnail");
        if (!thumb) return null;
        const reps = xmlTags(xml, "representation");
        const html = reps.find((e) => /html/i.test(attrText(e.attrs, "format")));
        const lic = tagText(xml, "mediaLicenseUrl") || val(pk(ent, "itemLicenseUrl")) || "";
        const org = val(pk(ent, "serviceOrganizationFull"));
        return rec({
          source: "ksamsok",
          id: tagText(xml, "entityUri") || tagText(xml, "id"),
          title: tagText(xml, "itemLabel"),
          maker:
            tagText(xml, "nameLabel").replace(/^[^:]{1,40}:\s*/, "") || tagText(xml, "byline"),
          date: tagText(xml, "timeLabel") || tagText(xml, "fromTime"),
          kind: tagText(xml, "type"),
          thumb,
          full: src("highres") || thumb,
          link: html?.text || tagText(xml, "entityUri"),
          institution: org ? org + " (via K-samsök)" : "K-samsök, Swedish National Heritage Board",
          accession: tagText(xml, "idLabel"),
          rights: rights(lic, undefined, lic),
        });
      })
      .filter(Boolean) as ReturnType<typeof rec>[];
    return { items, total: res.totalHits || 0, more: page * n < (res.totalHits || 0) };
  },
};

const OVERSE_NAMES: Record<string, string> = {
  brooklynmuseum: "Brooklyn Museum",
  museumsvictoria: "Museums Victoria",
  digitaltmuseum: "DigitaltMuseum (Norway and Sweden)",
  finnish_heritage_agency: "Finnish Heritage Agency",
  finnish_satakunnan_museum: "Satakunta Museum",
  national_museum_of_finland: "National Museum of Finland",
  nypl: "New York Public Library",
  bib_gulbenkian: "Biblioteca de Arte, Calouste Gulbenkian Foundation",
  flickr: "Flickr",
};

const openverse = (id: string, name: string, sources: string, kind: "aggregator" | "commons"): Adapter => ({
  id,
  name,
  institution: "",
  kind,
  home: "https://openverse.org/",
  browserSafe: true,
  async search(q, page, n) {
    const size = Math.min(n, 20);
    const d = await getJSON<any>(
      `https://api.openverse.org/v1/images/?q=${enc(q)}&source=${sources}&page_size=${size}&page=${page}`,
    );
    const items = (d.results || []).map((o: any) =>
      rec({
        source: id,
        id: String(o.id),
        title: o.title,
        maker: o.creator || "",
        kind: o.category || "",
        thumb: o.thumbnail || o.url,
        full: o.url,
        link: o.foreign_landing_url || o.url,
        institution:
          (OVERSE_NAMES[o.source] || o.source) + (o.source === "flickr" ? "" : " (via Openverse)"),
        accession: o.id,
        rights: rights(
          `${o.license || ""} ${o.license_url || ""}`,
          o.license
            ? `CC ${o.license.toUpperCase()} ${o.license_version || ""}`
                .replace("CC PDM", "Public Domain Mark")
                .replace("CC CC0", "CC0")
                .trim()
            : undefined,
          o.license_url,
        ),
      }),
    );
    return { items, total: d.result_count || 0, more: page < (d.page_count || 0) };
  },
});

const commons: Adapter = {
  id: "commons",
  name: "Wikimedia Commons",
  short: "Commons",
  institution: "Wikimedia Commons",
  kind: "commons",
  home: "https://commons.wikimedia.org/",
  browserSafe: true,
  async search(q, page, n) {
    const d = await getJSON<any>(
      `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrsearch=${enc(
        q + " filetype:bitmap",
      )}&gsrlimit=${n}&gsroffset=${(page - 1) * n}&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=500&gsrinfo=totalhits`,
    );
    const pages = Object.values((d.query?.pages || {}) as Record<string, any>).sort(
      (a: any, b: any) => (a.index || 0) - (b.index || 0),
    );
    const items = pages
      .map((p: any) => {
        const ii = (p.imageinfo || [])[0];
        if (!ii) return null;
        const m = ii.extmetadata || {};
        const v = (k: string) => strip(m[k]?.value || "");
        const name = p.title.replace(/^File:/, "");
        return rec({
          source: "commons",
          id: String(p.pageid),
          title: v("ObjectName") || name.replace(/\.[a-z0-9]+$/i, "").replace(/_/g, " "),
          maker: v("Artist"),
          date: v("DateTimeOriginal").slice(0, 10),
          kind: ii.mime,
          thumb: ii.thumburl,
          full: ii.url,
          link: ii.descriptionurl,
          institution: "Wikimedia Commons",
          accession: p.title,
          credit: v("Credit"),
          rights: rights(
            (v("LicenseShortName") + " " + v("LicenseUrl")).trim(),
            v("LicenseShortName") || undefined,
            v("LicenseUrl"),
          ),
        });
      })
      .filter(Boolean) as ReturnType<typeof rec>[];
    const total = d.query?.searchinfo?.totalhits || items.length;
    return { items, total, more: !!d.continue };
  },
};

const openverseMixed = openverse(
  "openverse",
  "Openverse (Brooklyn, NYPL, Nordic, more)",
  "brooklynmuseum,museumsvictoria,digitaltmuseum,finnish_heritage_agency,finnish_satakunnan_museum,national_museum_of_finland,nypl,bib_gulbenkian",
  "aggregator",
);
const flickr = openverse("flickr", "Flickr (open licences)", "flickr", "commons");

export const AGGREGATOR_ADAPTERS: Adapter[] = [europeana, jps, ksamsok, openverseMixed, flickr, commons];
