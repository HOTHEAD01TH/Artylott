import { getJSON, pool, first, clean } from "../fetch";
import { rights } from "../rights";
import { rec, plainMaker, siMaker, arr, enc, type Adapter } from "./shared";

/* eslint-disable @typescript-eslint/no-explicit-any */

const met: Adapter = {
  id: "met",
  name: "The Met",
  institution: "Metropolitan Museum of Art, New York",
  kind: "museum",
  home: "https://www.metmuseum.org/art/collection",
  browserSafe: true,
  async search(q, page, n) {
    const base = "https://collectionapi.metmuseum.org/public/collection/v1.1";
    const s = await getJSON<any>(
      `${base}/search?q=${enc(q)}&hasImages=true&limit=${n}&offset=${(page - 1) * n}`,
    );
    const ids: number[] = Array.isArray(s.objectIDs) ? s.objectIDs : [];
    const objects = await pool(ids, 6, (id) =>
      getJSON<any>(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`),
    );
    const items = objects
      .filter((o): o is any => !!o?.primaryImageSmall)
      .map((o) =>
        rec({
          source: "met",
          id: String(o.objectID),
          title: o.title,
          maker: o.artistDisplayName,
          date: o.objectDate,
          medium: o.medium,
          kind: o.classification || o.objectName,
          thumb: o.primaryImageSmall,
          full: o.primaryImage || o.primaryImageSmall,
          link: o.objectURL,
          institution: this.institution,
          accession: o.accessionNumber,
          credit: o.creditLine,
          rights: o.isPublicDomain
            ? rights("public domain", "public domain (Met Open Access)")
            : rights("copyrighted", "in copyright or restricted"),
        }),
      );
    const total = s.total || 0;
    return { items, total, more: page * n < total };
  },
};

const aic: Adapter = {
  id: "aic",
  name: "Art Institute of Chicago",
  short: "AIC",
  institution: "Art Institute of Chicago",
  kind: "museum",
  home: "https://www.artic.edu/collection",
  browserSafe: true,
  async search(q, page, n) {
    const f =
      "id,title,image_id,artist_display,date_display,medium_display,is_public_domain,credit_line,main_reference_number,artwork_type_title,copyright_notice";
    const d = await getJSON<any>(
      `https://api.artic.edu/api/v1/artworks/search?q=${enc(q)}&limit=${n}&page=${page}&fields=${f}`,
    );
    const iiif = d.config?.iiif_url || "https://www.artic.edu/iiif/2";
    const items = (d.data || [])
      .filter((o: any) => o.image_id)
      .map((o: any) =>
        rec({
          source: "aic",
          id: String(o.id),
          title: o.title,
          maker: plainMaker(o.artist_display),
          date: o.date_display,
          medium: o.medium_display,
          kind: o.artwork_type_title,
          thumb: `${iiif}/${o.image_id}/full/400,/0/default.jpg`,
          full: `${iiif}/${o.image_id}/full/${o.is_public_domain ? 1686 : 843},/0/default.jpg`,
          link: `https://www.artic.edu/artworks/${o.id}`,
          institution: this.institution,
          accession: o.main_reference_number,
          credit: o.credit_line,
          rights: o.is_public_domain
            ? rights("cc0", "public domain (CC0)")
            : rights(
                "copyrighted",
                o.copyright_notice ? "in copyright: " + clean(o.copyright_notice) : "in copyright",
              ),
        }),
      );
    const total = d.pagination?.total || 0;
    return { items, total, more: page * n < total };
  },
};

const cma: Adapter = {
  id: "cma",
  name: "Cleveland Museum of Art",
  short: "Cleveland",
  institution: "Cleveland Museum of Art",
  kind: "museum",
  home: "https://www.clevelandart.org/art/collection/search",
  browserSafe: true,
  async search(q, page, n) {
    const d = await getJSON<any>(
      `https://openaccess-api.clevelandart.org/api/artworks/?q=${enc(q)}&has_image=1&limit=${n}&skip=${(page - 1) * n}`,
    );
    const items = (d.data || [])
      .filter((o: any) => o.images?.web)
      .map((o: any) =>
        rec({
          source: "cma",
          id: String(o.id),
          title: o.title,
          maker: plainMaker(o.creators?.[0]?.description),
          date: o.creation_date,
          medium: o.technique,
          kind: o.type,
          thumb: o.images.web.url,
          full: (o.images.print || o.images.web).url,
          link: o.url,
          institution: this.institution,
          accession: o.accession_number,
          credit: o.creditline,
          rights:
            o.share_license_status === "CC0"
              ? rights("cc0", "public domain (CC0)")
              : rights("copyrighted", "in copyright"),
        }),
      );
    const total = d.info?.total || 0;
    return { items, total, more: page * n < total };
  },
};

const vam: Adapter = {
  id: "vam",
  name: "V&A",
  institution: "Victoria and Albert Museum, London",
  kind: "museum",
  home: "https://collections.vam.ac.uk/",
  browserSafe: true,
  async search(q, page, n) {
    const d = await getJSON<any>(
      `https://api.vam.ac.uk/v2/objects/search?q=${enc(q)}&images_exist=1&page_size=${n}&page=${page}`,
    );
    const items = (d.records || [])
      .filter((o: any) => o._images?._iiif_image_base_url)
      .map((o: any) => {
        const b = o._images._iiif_image_base_url;
        return rec({
          source: "vam",
          id: String(o.systemNumber),
          title: o._primaryTitle || o.objectType,
          maker: o._primaryMaker?.name || "",
          makerInverted: true,
          date: o._primaryDate,
          kind: o.objectType,
          thumb: b + "full/!400,400/0/default.jpg",
          full: b + "full/!2000,2000/0/default.jpg",
          link: `https://collections.vam.ac.uk/item/${o.systemNumber}/`,
          institution: this.institution,
          accession: o.accessionNumber,
          rights: rights(
            "v&a terms",
            "V&A terms: non-commercial use",
            "https://www.vam.ac.uk/info/va-websites-terms-conditions",
          ),
        });
      });
    const total = d.info?.record_count || 0;
    return { items, total, more: page * n < total };
  },
};

const rijks: Adapter = {
  id: "rijks",
  name: "Rijksmuseum",
  institution: "Rijksmuseum, Amsterdam",
  kind: "museum",
  home: "https://www.rijksmuseum.nl/en/collection",
  browserSafe: true,
  async search(q, page, n) {
    const u = (f: string) =>
      `https://data.rijksmuseum.nl/search/collection?${f}=${enc(q)}&imageAvailable=true`;
    // Linked Art has no full-text field: title and description are both asked and merged
    const [a, b] = await Promise.all([
      getJSON<any>(u("title")).catch(() => null),
      getJSON<any>(u("description")).catch(() => null),
    ]);
    if (!a && !b) throw new Error("no answer");
    const seen = new Set<string>();
    const ids: string[] = [];
    for (const d of [a, b])
      for (const it of d?.orderedItems || [])
        if (!seen.has(it.id)) {
          seen.add(it.id);
          ids.push(it.id);
        }
    const slice = ids.slice((page - 1) * n, page * n);
    const objects = await pool(slice, 6, (id) =>
      getJSON<any>(id, { headers: { Accept: "application/ld+json" } }),
    );
    const items = objects
      .filter(Boolean)
      .map((o) => {
        try {
          return parseRijks(o, this.institution);
        } catch {
          return null;
        }
      })
      .filter((r): r is NonNullable<typeof r> => !!r && !!r.thumb);
    return { items, total: ids.length, more: page * n < ids.length };
  },
};

function parseRijks(o: any, institution: string) {
  const EN = "http://vocab.getty.edu/aat/300388277";
  const ids = arr<any>(o.identified_by);
  const names = ids.filter((x: any) => x?.type === "Name");
  const nm = names.find((x: any) => arr<any>(x.language).some((l: any) => l?.id === EN)) || names[0];
  const num = ids.find((x: any) => x?.type === "Identifier")?.content || "";
  const prod = o.produced_by || {};
  const parts = arr<any>(prod.part);
  const agents = [...arr<any>(prod.carried_out_by), ...parts.flatMap((p: any) => arr<any>(p?.carried_out_by))];
  const label = (a: any) => {
    const ns = arr<any>(a?.notation);
    const en = ns.find((x: any) => x?.["@language"] === "en") || ns[0];
    return en?.["@value"] || a?._label || "";
  };
  const ts = prod.timespan || parts.find((p: any) => p?.timespan)?.timespan || {};
  const date = arr<any>(ts.identified_by)[0]?.content || "";
  let img = "";
  let lic = "";
  let licUrl = "";
  const walk = (x: any) => {
    if (!x || typeof x !== "object") return;
    if (Array.isArray(x)) return x.forEach(walk);
    if (x.access_point && !img) {
      const ap = arr<any>(x.access_point).find((a: any) => a && /iiif|micr\.io/.test(a.id));
      if (ap) img = ap.id;
    }
    if (typeof x.id === "string" && /creativecommons|rightsstatements/.test(x.id) && !licUrl) licUrl = x.id;
    if (typeof x._label === "string" && /public domain|cc|copyright|licen/i.test(x._label) && !lic)
      lic = x._label;
    Object.values(x).forEach(walk);
  };
  walk(o.subject_of);
  if (!img) throw new Error("no image");
  const m = /^(https:\/\/iiif\.micr\.io\/[^/]+)\//.exec(img);
  return rec({
    source: "rijks",
    id: String(o.id).split("/").pop()!,
    title: nm?.content || num,
    maker: agents.map(label).filter(Boolean)[0] || "",
    date,
    thumb: m ? m[1] + "/full/400,/0/default.jpg" : img,
    full: m ? m[1] + "/full/2000,/0/default.jpg" : img,
    link: num ? `https://www.rijksmuseum.nl/en/collection/${enc(num)}` : o.id,
    institution,
    accession: num,
    rights: rights(licUrl || lic, lic || undefined, licUrl),
  });
}

const smk: Adapter = {
  id: "smk",
  name: "SMK",
  institution: "Statens Museum for Kunst, Copenhagen",
  kind: "museum",
  home: "https://open.smk.dk/",
  browserSafe: true,
  async search(q, page, n) {
    const d = await getJSON<any>(
      `https://api.smk.dk/api/v1/art/search/?keys=${enc(q)}&offset=${(page - 1) * n}&rows=${n}&filters=[has_image:true]&lang=en`,
    );
    const items = (d.items || [])
      .filter((o: any) => o.image_thumbnail)
      .map((o: any) => {
        const t =
          (o.titles || []).find((x: any) => /engelsk|english/i.test(x.language || "")) ||
          (o.titles || [])[0] ||
          {};
        return rec({
          source: "smk",
          id: String(o.object_number),
          title: t.title,
          maker: o.production?.[0]?.creator || "",
          makerInverted: true,
          date: o.production_date?.[0]?.period,
          medium: (o.techniques || [])[0],
          kind: o.object_names?.[0]?.name,
          thumb: o.image_thumbnail,
          full: o.image_native || o.image_thumbnail,
          link: o.frontend_url,
          institution: this.institution,
          accession: o.object_number,
          credit: o.credit_line?.[0],
          rights: o.public_domain
            ? rights(o.rights || "public domain", "public domain")
            : rights(o.rights || "copyright"),
        });
      });
    return { items, total: d.found || 0, more: page * n < (d.found || 0) };
  },
};

const mia: Adapter = {
  id: "mia",
  name: "Minneapolis Institute of Art",
  short: "Mia",
  institution: "Minneapolis Institute of Art",
  kind: "museum",
  home: "https://collections.artsmia.org/",
  browserSafe: true,
  async search(q, page, n) {
    const d = await getJSON<any>(`https://search.artsmia.org/${enc(q)}?size=${n}&from=${(page - 1) * n}`);
    const h = d.hits || {};
    const total = typeof h.total === "object" ? h.total.value : h.total || 0;
    const items = (h.hits || [])
      .map((x: any) => x._source || {})
      .filter((o: any) => o.image === "valid" && o.public_access !== 0)
      .map((o: any) => {
        const host = `https://${o.id % 7}.api.artsmia.org`;
        return rec({
          source: "mia",
          id: String(o.id),
          title: o.title,
          maker: plainMaker(o.artist),
          date: o.dated,
          medium: o.medium,
          kind: o.classification,
          thumb: `${host}/400/${o.id}.jpg`,
          full: `${host}/800/${o.id}.jpg`,
          link: `https://collections.artsmia.org/art/${o.id}`,
          institution: this.institution,
          accession: o.accession_number,
          credit: o.creditline,
          rights: rights(o.rights_type || o.image_copyright || "", o.rights_type || undefined),
        });
      });
    return { items, total, more: page * n < total };
  },
};

const princeton: Adapter = {
  id: "princeton",
  name: "Princeton University Art Museum",
  short: "Princeton",
  institution: "Princeton University Art Museum",
  kind: "museum",
  home: "https://artmuseum.princeton.edu/collections",
  browserSafe: true,
  async search(q, page, n) {
    const d = await getJSON<any>(
      `https://data.artmuseum.princeton.edu/search?q=${enc(q)}&type=artobjects&size=${n}&from=${(page - 1) * n}`,
    );
    const h = d.hits || {};
    const total = typeof h.total === "object" ? h.total.value : h.total || 0;
    const items = (h.hits || [])
      .map((x: any) => x._source || {})
      .filter((o: any) => arr<any>(o.primaryimage).length)
      .map((o: any) => {
        const b = arr<string>(o.primaryimage)[0];
        return rec({
          source: "princeton",
          id: String(o.objectid),
          title: o.displaytitle,
          maker: siMaker(o.displaymaker),
          date: o.displaydate,
          medium: o.medium,
          thumb: b + "/full/400,/0/default.jpg",
          full: b + "/full/2000,/0/default.jpg",
          link: `https://artmuseum.princeton.edu/collections/objects/${o.objectid}`,
          institution: this.institution,
          accession: o.objectnumber,
          credit: o.creditline,
          rights: rights("", "see museum image terms"),
        });
      });
    return { items, total, more: page * n < total };
  },
};

const lux: Adapter = {
  id: "lux",
  name: "Yale (LUX)",
  short: "Yale",
  institution: "Yale University",
  kind: "museum",
  home: "https://lux.collections.yale.edu/",
  browserSafe: true,
  async search(q, page, n) {
    const query = JSON.stringify({ AND: [{ text: q }, { hasDigitalImage: 1 }] });
    const d = await getJSON<any>(
      `https://lux.collections.yale.edu/api/search/item?q=${enc(query)}&page=${page}&pageLength=${n}`,
    );
    const ids: string[] = (d.orderedItems || []).map((x: any) => x.id);
    const objects = await pool(ids, 6, (id) => getJSON<any>(id));
    const items = objects
      .filter(Boolean)
      .map((o) => {
        try {
          return parseLux(o as any, this.institution);
        } catch {
          return null;
        }
      })
      .filter((r): r is NonNullable<typeof r> => !!r && !!r.thumb);
    // LUX reports no total; a full page means there is more
    return {
      items,
      total: ids.length < n ? (page - 1) * n + ids.length : page * n + 1,
      more: ids.length === n,
      estimate: true,
    };
  },
};

function parseLux(o: any, institution: string) {
  const names = arr<any>(o.identified_by).filter((x: any) => x?.type === "Name");
  const prod = o.produced_by || o.created_by || {};
  const parts = arr<any>(prod.part);
  const agents = [...arr<any>(prod.carried_out_by), ...parts.flatMap((p: any) => arr<any>(p?.carried_out_by))];
  const ts = prod.timespan || parts.find((p: any) => p?.timespan)?.timespan || {};
  let img = "";
  for (const rep of arr<any>(o.representation))
    for (const dob of arr<any>(rep.digitally_shown_by))
      for (const ap of arr<any>(dob.access_point)) if (!img && ap.id) img = ap.id;
  if (!img) throw new Error("no image");
  const unit = arr<any>(o.member_of).map((m: any) => m?._label).filter(Boolean)[0] || "";
  return rec({
    source: "lux",
    id: String(o.id).split("/").pop()!,
    title: names[0]?.content || o._label,
    maker: agents[0]?._label || "",
    date: arr<any>(ts.identified_by)[0]?.content || "",
    thumb: img,
    full: img.replace(/\/full\/![0-9]+,[0-9]+\//, "/full/!2000,2000/"),
    link: String(o.id).replace("/data/", "/view/"),
    institution: unit ? `${unit}, Yale University` : institution,
    accession: arr<any>(o.identified_by).find((x: any) => x?.type === "Identifier")?.content || "",
    rights: rights("", "see Yale image terms"),
  });
}

const smg: Adapter = {
  id: "smg",
  name: "Science Museum Group",
  short: "Science Museum",
  institution: "Science Museum Group, London",
  kind: "museum",
  home: "https://collection.sciencemuseumgroup.org.uk/",
  browserSafe: true,
  async search(q, page, n) {
    const d = await getJSON<any>(
      `https://collection.sciencemuseumgroup.org.uk/search/images?q=${enc(q)}&page%5Bnumber%5D=${page - 1}&page%5Bsize%5D=${n}`,
      { headers: { Accept: "application/json" } },
    );
    const base = "https://coimages.sciencemuseumgroup.org.uk/";
    const items = (d.data || [])
      .map((x: any) => {
        const a = x.attributes || {};
        const mm = arr<any>(a.multimedia).find((m: any) => m?.["@processed"]);
        if (!mm) return null;
        const p = mm["@processed"];
        const pick = (...ks: string[]) => {
          for (const k of ks) if (p[k]?.location) return base + p[k].location;
          return "";
        };
        const cr = a.creation || {};
        const maker =
          arr<any>(cr.maker)
            .map((m: any) => m?.summary?.title || arr<any>(m?.name)[0]?.value)
            .filter(Boolean)[0] || "";
        return rec({
          source: "smg",
          id: String(x.id),
          title: arr<any>(a.title)[0]?.value || a.summary?.title,
          maker,
          date: arr<any>(cr.date)[0]?.value || "",
          kind: arr<any>(a.name)[0]?.value || "",
          thumb: pick("medium_thumbnail", "small_thumbnail", "medium", "large"),
          full: pick("large", "medium"),
          link: x.links?.self || "",
          institution: this.institution,
          accession: arr<any>(a.identifier)[0]?.value || x.id,
          rights: rights(
            "by-nc-sa",
            "CC BY-NC-SA 4.0 (Science Museum Group)",
            "https://creativecommons.org/licenses/by-nc-sa/4.0/",
          ),
        });
      })
      .filter(Boolean) as ReturnType<typeof rec>[];
    const m = d.meta || {};
    const total = m.count?.type?.all || 0;
    return { items, total, more: page < (m.total_pages || 0) };
  },
};

export const MUSEUM_ADAPTERS: Adapter[] = [met, aic, cma, vam, rijks, smk, mia, princeton, lux, smg];
export { first };
