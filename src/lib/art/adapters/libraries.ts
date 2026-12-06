import { getJSON, pool, first, clean } from "../fetch";
import { rights } from "../rights";
import { rec, plainMaker, siMaker, titleCase, arr, enc, type Adapter } from "./shared";

/* eslint-disable @typescript-eslint/no-explicit-any */

const loc: Adapter = {
  id: "loc",
  name: "Library of Congress",
  short: "LoC",
  institution: "Library of Congress, Washington, DC",
  kind: "library",
  home: "https://www.loc.gov/photos/",
  browserSafe: true,
  async search(q, page, n) {
    const d = await getJSON<any>(`https://www.loc.gov/photos/?q=${enc(q)}&fo=json&c=${n}&sp=${page}`);
    const images = (list: string[] | undefined) =>
      (list || []).map((u) => u.split("#")[0]).filter((u) => !/\.gif$/.test(u));
    const items = (d.results || [])
      .filter((o: any) => o.image_url?.length)
      .map((o: any) => {
        const ims = images(o.image_url);
        return rec({
          source: "loc",
          id: String(o.id || "").replace(/\/$/, "").split("/").pop()!,
          title: clean(first(o.title)),
          maker: titleCase(first(o.contributor)),
          date: o.date ? String(o.date).slice(0, 4) : "",
          medium: first(o.medium),
          kind: first(o.original_format),
          thumb: ims.find((u) => /_150px|t\.jpg|r\.jpg/.test(u)) || ims[0],
          full: ims[ims.length - 1],
          link: o.url || o.id,
          institution: this.institution,
          accession: String(o.id || "").replace(/^https?:\/\/www\.loc\.gov/, "loc.gov"),
          rights: rights(first(o.rights) || "", first(o.rights) ? undefined : "see rights statement at source"),
        });
      });
    return { items, total: d.pagination?.of || 0, more: !!d.pagination?.next };
  },
};

const wellcome: Adapter = {
  id: "wellcome",
  name: "Wellcome Collection",
  short: "Wellcome",
  institution: "Wellcome Collection, London",
  kind: "library",
  home: "https://wellcomecollection.org/collections",
  browserSafe: true,
  async search(q, page, n) {
    const d = await getJSON<any>(
      `https://api.wellcomecollection.org/catalogue/v2/images?query=${enc(q)}&pageSize=${n}&page=${page}&include=source.contributors`,
    );
    const items = (d.results || [])
      .map((o: any) => {
        const loc = (o.locations || [])[0] || o.thumbnail || {};
        const base = String(loc.url || "").replace(/\/info\.json$/, "");
        const lic = loc.license || {};
        const src = o.source || {};
        const who = (src.contributors || [])[0]?.agent || {};
        return rec({
          source: "wellcome",
          id: String(o.id),
          title: src.title,
          maker: who.label || "",
          thumb: base + "/full/!400,400/0/default.jpg",
          full: base + "/full/!2400,2400/0/default.jpg",
          link: `https://wellcomecollection.org/works/${src.id}`,
          institution: this.institution,
          accession: src.id,
          credit: loc.credit,
          rights: rights(`${lic.id || ""} ${lic.label || ""}`, lic.label, lic.url),
        });
      })
      .filter((r: any) => r.thumb.startsWith("http"));
    return { items, total: d.totalResults || 0, more: page < (d.totalPages || 0) };
  },
};

const smithsonian: Adapter = {
  id: "smithsonian",
  name: "Smithsonian",
  institution: "Smithsonian Institution, Washington, DC",
  kind: "museum",
  home: "https://www.si.edu/search/collection-images",
  browserSafe: true,
  key: {
    name: "api.data.gov key",
    fallback: "DEMO_KEY",
    help: "https://api.data.gov/signup/",
    note: "Works on the shared DEMO_KEY (a few dozen searches an hour).",
  },
  async search(q, page, n) {
    const key = process.env.SMITHSONIAN_KEY || "DEMO_KEY";
    // many records are indexed as having images but carry none, so ask for three times the sheet
    const rows = Math.min(n * 3, 100);
    const d = await getJSON<any>(
      `https://api.si.edu/openaccess/api/v1.0/search?q=${enc(
        q + ' AND online_media_type:"Images"',
      )}&start=${(page - 1) * rows}&rows=${rows}&api_key=${enc(key)}`,
    );
    const r = d.response || {};
    const items = (r.rows || [])
      .map((x: any) => {
        const c = x.content || {};
        const dn = c.descriptiveNonRepeating || {};
        const ft = c.freetext || {};
        const m = ((dn.online_media || {}).media || []).find(
          (mm: any) => mm.type === "Images" && mm.content,
        );
        if (!m) return null;
        const isDelivery = /deliveryService/.test(m.content);
        const use = m.usage?.access || "";
        return rec({
          source: "smithsonian",
          id: String(x.id),
          title: x.title || dn.title?.content,
          maker: siMaker(ft.name?.[0]?.content),
          date: ft.date?.[0]?.content || "",
          medium: ft.physicalDescription?.[0]?.content || "",
          thumb: isDelivery ? m.content + "&max=400" : m.thumbnail || m.content,
          full: isDelivery ? m.content + "&max=2400" : m.content,
          link: dn.record_link || dn.guid,
          institution: (dn.data_source ? dn.data_source + ", " : "") + "Smithsonian Institution",
          accession: ft.identifier?.[0]?.content || dn.record_ID,
          credit: ft.creditLine?.[0]?.content || "",
          rights:
            use === "CC0" ? rights("cc0", "public domain (CC0)") : rights(use, use ? "usage: " + use : undefined),
        });
      })
      .filter(Boolean)
      .slice(0, n);
    return { items: items as ReturnType<typeof rec>[], total: r.rowCount || 0, more: page * rows < (r.rowCount || 0) };
  },
};

const ia: Adapter = {
  id: "ia",
  name: "Internet Archive",
  short: "Archive.org",
  institution: "Internet Archive",
  kind: "library",
  home: "https://archive.org/search?query=mediatype%3Aimage",
  browserSafe: true,
  async search(q, page, n) {
    const fl = ["identifier", "title", "creator", "date", "licenseurl", "collection"]
      .map((f) => "fl[]=" + f)
      .join("&");
    const d = await getJSON<any>(
      `https://archive.org/advancedsearch.php?q=${enc("(" + q + ") AND mediatype:image")}&${fl}&rows=${n}&page=${page}&output=json`,
    );
    const res = d.response || {};
    const items = (res.docs || []).map((o: any) =>
      rec({
        source: "ia",
        id: String(o.identifier),
        title: first(o.title),
        maker: first(o.creator),
        date: o.date ? String(o.date).slice(0, 4) : "",
        thumb: `https://archive.org/services/img/${o.identifier}`,
        full: "",
        link: `https://archive.org/details/${o.identifier}`,
        institution: "Internet Archive",
        accession: o.identifier,
        rights: rights(o.licenseurl || "", undefined, o.licenseurl),
      }),
    );
    return { items, total: res.numFound || 0, more: page * n < (res.numFound || 0) };
  },
  async resolveFull(r) {
    // the IIIF server lets a page fetch the image; archive.org/download does not
    try {
      const info = await getJSON<any>(`https://iiif.archive.org/iiif/3/${enc(r.id)}/info.json`);
      const base = info.id || info["@id"];
      if (base) return String(base).replace(/\/$/, "") + "/full/max/0/default.jpg";
    } catch {
      /* fall back to the original file */
    }
    const d = await getJSON<any>(`https://archive.org/metadata/${enc(r.id)}`);
    const files = (d.files || []).filter(
      (f: any) => /jpe?g|png|tiff?/i.test(f.format || f.name) && f.source === "original",
    );
    const pick = files.sort((a: any, b: any) => (+b.size || 0) - (+a.size || 0))[0];
    return pick
      ? `https://archive.org/download/${enc(r.id)}/${pick.name.split("/").map(enc).join("/")}`
      : r.thumb;
  },
};

const harvardlib: Adapter = {
  id: "harvardlib",
  name: "Harvard Library",
  institution: "Harvard Library",
  kind: "library",
  home: "https://library.harvard.edu/digital-collections",
  browserSafe: true,
  async search(q, page, n) {
    const d = await getJSON<any>(
      `https://api.lib.harvard.edu/v2/items.json?q=${enc(q)}&limit=${n}&start=${(page - 1) * n}&resourceType=still%20image&isOnline=true`,
    );
    const mods = arr<any>(d.items?.mods);
    const txt = (v: any): string => {
      const x = arr<any>(v)[0];
      return x == null ? "" : typeof x === "object" ? x["#text"] || "" : String(x);
    };
    const items = mods
      .map((m: any) => {
        const urls: any[] = [];
        const walk = (x: any) => {
          if (!x || typeof x !== "object") return;
          if (Array.isArray(x)) return x.forEach(walk);
          if (x.url) arr<any>(x.url).forEach((u: any) => urls.push(typeof u === "object" ? u : { "#text": u }));
          Object.entries(x).forEach(([k, v]) => {
            if (k !== "url") walk(v);
          });
        };
        walk(m.location);
        walk(m.relatedItem);
        const pv = urls.find((u) => u["@access"] === "preview");
        if (!pv) return null;
        const raw = urls.find((u) => u["@access"] === "raw object");
        const ctx = urls.find((u) => u["@access"] === "object in context");
        const ti = arr<any>(m.titleInfo)[0] || {};
        const nm = arr<any>(m.name)[0] || {};
        const oi = arr<any>(m.originInfo)[0] || {};
        const restricted = raw && /restricted/i.test(raw["@note"] || "");
        const id = txt(arr<any>(m.recordInfo)[0]?.recordIdentifier);
        return rec({
          source: "harvardlib",
          id: id || pv["#text"],
          title: txt(ti.title),
          maker: txt(nm.namePart),
          date: txt(oi.dateCreated) || txt(oi.dateOther) || txt(oi.dateIssued),
          thumb: pv["#text"].replace(/width=\d+&height=\d+/, "width=400&height=400"),
          full:
            raw && !restricted
              ? raw["#text"]
              : pv["#text"].replace(/width=\d+&height=\d+/, "width=1200&height=1200"),
          link: ctx?.["#text"] || raw?.["#text"] || pv["#text"],
          institution: this.institution,
          accession: id,
          rights: restricted
            ? rights("rights reserved", "full image restricted to Harvard users")
            : rights(txt(m.accessCondition), txt(m.accessCondition) || undefined),
        });
      })
      .filter(Boolean);
    const total = +(d.pagination?.numFound || 0);
    return { items: items as ReturnType<typeof rec>[], total, more: page * n < Math.min(total, 10000) };
  },
};

const rumsey: Adapter = {
  id: "rumsey",
  name: "David Rumsey Map Collection",
  short: "Rumsey",
  institution: "David Rumsey Map Collection, Stanford University",
  kind: "library",
  home: "https://www.davidrumsey.com/",
  browserSafe: true,
  async search(q, page, n) {
    const d = await getJSON<any>(
      `https://www.davidrumsey.com/luna/servlet/as/search?q=${enc(q)}&os=${(page - 1) * n}&bs=${n}`,
    );
    const total = +d.totalResults || 0;
    const items = (d.results || [])
      .filter((o: any) => o.urlSize2)
      .map((o: any) => {
        const f: Record<string, string> = {};
        arr<any>(o.fieldValues).forEach((fv: any) =>
          Object.entries(fv).forEach(([k, v]) => {
            if (!f[k]) f[k] = arr<string>(v as any)[0];
          }),
        );
        return rec({
          source: "rumsey",
          id: String(o.id),
          title: f["Short Title"] || o.displayName,
          maker: f["Author"] || f["Publisher"] || "",
          date: f["Date"] || f["Pub Date"] || "",
          kind: f["Type"] || "Map",
          thumb: o.urlSize2,
          full: `https://www.davidrumsey.com/luna/servlet/iiif/${o.id}/full/2000,/0/default.jpg`,
          link: `https://www.davidrumsey.com/luna/servlet/detail/${o.id}`,
          institution: this.institution,
          accession: f["List No"] || o.id,
          rights: rights(
            "by-nc-sa",
            "CC BY-NC-SA 3.0 (David Rumsey Map Collection)",
            "https://creativecommons.org/licenses/by-nc-sa/3.0/",
          ),
        });
      });
    return { items, total, more: page * n < total };
  },
};

export const LIBRARY_ADAPTERS: Adapter[] = [loc, wellcome, smithsonian, ia, harvardlib, rumsey];
export { pool, plainMaker };
