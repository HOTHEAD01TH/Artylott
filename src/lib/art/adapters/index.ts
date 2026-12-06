import type { Adapter } from "./shared";
import { MUSEUM_ADAPTERS } from "./museums";
import { LIBRARY_ADAPTERS } from "./libraries";
import { AGGREGATOR_ADAPTERS } from "./aggregators";

export const SOURCES: Adapter[] = [
  ...MUSEUM_ADAPTERS,
  ...LIBRARY_ADAPTERS,
  ...AGGREGATOR_ADAPTERS,
];

export const sourceById = (id: string) => SOURCES.find((s) => s.id === id);

export const SOURCE_GROUPS: { kind: Adapter["kind"]; label: string; note: string }[] = [
  { kind: "museum", label: "Museums", note: "Object collections with open APIs" },
  { kind: "library", label: "Libraries & archives", note: "Prints, photographs, maps, manuscripts" },
  { kind: "aggregator", label: "Aggregators", note: "One key to many institutions" },
  { kind: "commons", label: "Open commons", note: "Openly licensed photographs and media" },
];

/** Extra facts for the source directory and the landing page. */
export const SOURCE_FACTS: Record<string, { country: string; formats: string; scale: string }> = {
  met: { country: "US", formats: "Paintings, objects, costume", scale: "1.5M records" },
  aic: { country: "US", formats: "Paintings, prints, design", scale: "120k records" },
  cma: { country: "US", formats: "Global art, textiles", scale: "60k open access" },
  vam: { country: "UK", formats: "Design, fashion, sculpture", scale: "1.2M records" },
  rijks: { country: "NL", formats: "Dutch Golden Age, prints", scale: "700k records" },
  smk: { country: "DK", formats: "Danish and European art", scale: "250k images" },
  mia: { country: "US", formats: "Global art, decorative arts", scale: "89k objects" },
  princeton: { country: "US", formats: "Global art, photography", scale: "100k objects" },
  lux: { country: "US", formats: "Yale's galleries, libraries, museums", scale: "Multi-institution" },
  smg: { country: "UK", formats: "Science, technology, engineering", scale: "300k images" },
  loc: { country: "US", formats: "Prints, photographs, posters", scale: "Millions" },
  wellcome: { country: "UK", formats: "Medicine, anatomy, botany", scale: "280k images" },
  smithsonian: { country: "US", formats: "Institution-wide collections", scale: "Millions" },
  ia: { country: "Global", formats: "Books, scans, media", scale: "Millions" },
  harvardlib: { country: "US", formats: "Library images and manuscripts", scale: "Millions" },
  rumsey: { country: "US", formats: "Historical maps and atlases", scale: "150k maps" },
  europeana: { country: "EU", formats: "Everything European heritage", scale: "50M items" },
  jps: { country: "JP", formats: "Art, books, photographs", scale: "30M items" },
  ksamsok: { country: "SE", formats: "Swedish heritage objects", scale: "7M records" },
  openverse: { country: "Global", formats: "Museum and library images", scale: "Multi-source" },
  flickr: { country: "Global", formats: "Openly licensed photography", scale: "Millions" },
  commons: { country: "Global", formats: "Everything Wikimedia", scale: "100M files" },
};

export interface Linkout {
  group: string;
  id: string;
  name: string;
  country: string;
  note?: string;
  queryUrl?: (q: string) => string;
  home: string;
}

const q = (base: string, param = "q") => (query: string) =>
  base + (base.includes("?") ? "&" : "?") + param + "=" + encodeURIComponent(query);

/**
 * Collections with no search API this app can call, or with their own
 * sign-in. The query is carried across and the page opens where you are
 * already signed in.
 */
export const LINKOUTS: Linkout[] = [
  // museums
  { group: "Museums", id: "getty", name: "Getty Museum", country: "US", home: "https://www.getty.edu/art/collection/search", queryUrl: q("https://www.getty.edu/art/collection/search", "q") },
  { group: "Museums", id: "nga", name: "National Gallery of Art", country: "US", home: "https://www.nga.gov/artworks", queryUrl: q("https://www.nga.gov/artworks/free-search", "keyword") },
  { group: "Museums", id: "bm", name: "British Museum", country: "UK", home: "https://www.britishmuseum.org/collection", queryUrl: q("https://www.britishmuseum.org/collection/search?image=true&keyword=", "") },
  { group: "Museums", id: "louvre", name: "Louvre", country: "FR", home: "https://collections.louvre.fr/", queryUrl: q("https://collections.louvre.fr/en/recherche") },
  { group: "Museums", id: "tate", name: "Tate", country: "UK", home: "https://www.tate.org.uk/art", queryUrl: q("https://www.tate.org.uk/search") },
  { group: "Museums", id: "moma", name: "MoMA", country: "US", home: "https://www.moma.org/collection/", queryUrl: q("https://www.moma.org/collection/") },
  { group: "Museums", id: "prado", name: "Museo del Prado", country: "ES", home: "https://www.museodelprado.es/en/the-collection", queryUrl: q("https://www.museodelprado.es/en/the-collection/art-works", "search") },
  { group: "Museums", id: "parismusees", name: "Paris Musées", country: "FR", home: "https://www.parismuseescollections.paris.fr/en", queryUrl: q("https://www.parismuseescollections.paris.fr/en/recherche/type/oeuvre", "keys") },
  { group: "Museums", id: "smb", name: "Staatliche Museen zu Berlin", country: "DE", home: "https://recherche.smb.museum/", queryUrl: q("https://recherche.smb.museum/?language=en&question=", "") },
  { group: "Museums", id: "mkg", name: "MK&G Hamburg", country: "DE", home: "https://sammlungonline.mkg-hamburg.de/", queryUrl: q("https://sammlungonline.mkg-hamburg.de/en/search", "s") },
  { group: "Museums", id: "harvard", name: "Harvard Art Museums", country: "US", home: "https://harvardartmuseums.org/collections", queryUrl: q("https://harvardartmuseums.org/collections") },
  { group: "Museums", id: "tepapa", name: "Te Papa", country: "NZ", home: "https://collections.tepapa.govt.nz/", queryUrl: (query) => "https://collections.tepapa.govt.nz/search/" + encodeURIComponent(query) },
  { group: "Museums", id: "colbase", name: "ColBase (Japanese national museums)", country: "JP", home: "https://colbase.nich.go.jp/", queryUrl: q("https://colbase.nich.go.jp/collection_items", "q") },
  { group: "Museums", id: "uffizi", name: "Uffizi Galleries", country: "IT", home: "https://www.uffizi.it/en/the-uffizi", queryUrl: undefined },
  { group: "Museums", id: "nationalgallery", name: "The National Gallery, London", country: "UK", home: "https://www.nationalgallery.org.uk/paintings", queryUrl: q("https://www.nationalgallery.org.uk/search", "q") },
  // libraries and archives
  { group: "Libraries & archives", id: "gallica", name: "Gallica (BnF)", country: "FR", home: "https://gallica.bnf.fr/", queryUrl: q("https://gallica.bnf.fr/services/engine/search/sru?operation=searchRetrieve&version=1.2&query=", "") },
  { group: "Libraries & archives", id: "nypl", name: "NYPL Digital Collections", country: "US", home: "https://digitalcollections.nypl.org/", queryUrl: q("https://digitalcollections.nypl.org/search/index", "keywords") },
  { group: "Libraries & archives", id: "bodleian", name: "Digital Bodleian", country: "UK", home: "https://digital.bodleian.ox.ac.uk/", queryUrl: q("https://digital.bodleian.ox.ac.uk/search/") },
  { group: "Libraries & archives", id: "cudl", name: "Cambridge Digital Library", country: "UK", home: "https://cudl.lib.cam.ac.uk/", queryUrl: q("https://cudl.lib.cam.ac.uk/search") },
  { group: "Libraries & archives", id: "dnz", name: "DigitalNZ", country: "NZ", home: "https://digitalnz.org/", queryUrl: q("https://digitalnz.org/records", "text") },
  { group: "Libraries & archives", id: "trove", name: "Trove", country: "AU", home: "https://trove.nla.gov.au/", queryUrl: q("https://trove.nla.gov.au/search/category/images", "keyword") },
  { group: "Libraries & archives", id: "finna", name: "Finna (Finland)", country: "FI", home: "https://www.finna.fi/", queryUrl: q("https://www.finna.fi/Search/Results", "lookfor") },
  { group: "Libraries & archives", id: "ddb", name: "Deutsche Digitale Bibliothek", country: "DE", home: "https://www.deutsche-digitale-bibliothek.de/", queryUrl: q("https://www.deutsche-digitale-bibliothek.de/searchresults") },
  { group: "Libraries & archives", id: "bhl", name: "Biodiversity Heritage Library", country: "Global", home: "https://www.biodiversitylibrary.org/", queryUrl: q("https://www.biodiversitylibrary.org/search", "searchTerm") },
  { group: "Libraries & archives", id: "dcomm", name: "Digital Commonwealth", country: "US", home: "https://www.digitalcommonwealth.org/", queryUrl: q("https://www.digitalcommonwealth.org/search") },
  { group: "Libraries & archives", id: "calisphere", name: "Calisphere", country: "US", home: "https://calisphere.org/", queryUrl: q("https://calisphere.org/search/") },
  { group: "Libraries & archives", id: "vatican", name: "Vatican Library (DigiVatLib)", country: "VA", home: "https://digi.vatlib.it/", queryUrl: undefined },
  { group: "Libraries & archives", id: "qdl", name: "Qatar Digital Library", country: "QA", home: "https://www.qdl.qa/", queryUrl: q("https://www.qdl.qa/en/search/site/", "") },
  { group: "Libraries & archives", id: "pma", name: "Palestinian Museum Digital Archive", country: "PS", home: "https://palarchive.org/", queryUrl: q("https://palarchive.org/index.php/Search/objects", "search") },
  { group: "Libraries & archives", id: "akkasah", name: "Akkasah (NYU Abu Dhabi)", country: "AE", home: "https://akkasah.org/", queryUrl: q("https://akkasah.org/", "s") },
  { group: "Libraries & archives", id: "aif", name: "Arab Image Foundation", country: "LB", home: "https://arabimagefoundation.org/", queryUrl: q("https://arabimagefoundation.org/search") },
  { group: "Libraries & archives", id: "eap", name: "Endangered Archives Programme", country: "UK", home: "https://eap.bl.uk/", queryUrl: q("https://eap.bl.uk/search", "query") },
  { group: "Libraries & archives", id: "dpla", name: "Digital Public Library of America", country: "US", home: "https://dp.la/", queryUrl: q("https://dp.la/search?type=%22image%22&q=", "") },
  // aggregators, national and subject
  { group: "National aggregators", id: "jsearch", name: "Japan Search", country: "JP", home: "https://jpsearch.go.jp/", queryUrl: q("https://jpsearch.go.jp/search?query=", "") },
  { group: "National aggregators", id: "digitaltmuseum", name: "DigitaltMuseum", country: "NO/SE", home: "https://digitaltmuseum.org/", queryUrl: q("https://digitaltmuseum.org/search") },
  { group: "National aggregators", id: "kringla", name: "Kringla (Sweden)", country: "SE", home: "https://www.kringla.nu/kringla/", queryUrl: q("https://www.kringla.nu/kringla/sok?filter=", "") },
  { group: "National aggregators", id: "archnet", name: "Archnet", country: "Global", note: "Opens its search page: it cannot take a query from a link.", home: "https://www.archnet.org/search" },
  { group: "National aggregators", id: "jstor", name: "JSTOR / Artstor", country: "Subscription", note: "Subscription; sign in first, then choose Images under content type.", home: "https://www.jstor.org/action/doBasicSearch", queryUrl: q("https://www.jstor.org/action/doBasicSearch?so=rel&Query=", "") },
];
