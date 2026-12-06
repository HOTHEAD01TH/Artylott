/** Hosts Artylott will relay images from. Nothing else. */
const ALLOWED = [
  "metmuseum.org",
  "artic.edu",
  "clevelandart.org",
  "vam.ac.uk",
  "micr.io",
  "rijksmuseum.nl",
  "smk.dk",
  "loc.gov",
  "wellcomecollection.org",
  "si.edu",
  "europeana.eu",
  "archive.org",
  "wikimedia.org",
  "wikipedia.org",
  "artsmia.org",
  "princeton.edu",
  "yale.edu",
  "sciencemuseumgroup.org.uk",
  "davidrumsey.com",
  "jpsearch.go.jp",
  "kulturarvsdata.se",
  "openverse.org",
  "flickr.com",
  "staticflickr.com",
  "harvard.edu",
  "harvardartmuseums.org",
  "dp.la",
  "tepapa.govt.nz",
  "cdn.tepapa.govt.nz",
  "googleusercontent.com",
  "cloudfront.net",
  "iiif.io",
  "bl.uk",
  "bnf.fr",
  "gallica.bnf.fr",
  "nga.gov",
  "getty.edu",
  "moma.org",
  "tate.org.uk",
  "digitalnz.org",
  "natlib.govt.nz",
  "trove.nla.gov.au",
  "finna.fi",
  "deutsche-digitale-bibliothek.de",
  "biodiversitylibrary.org",
  "digitalcommonwealth.org",
  "calisphere.org",
  "vaticanlibrary.va",
  "digi.vatlib.it",
  "qdl.qa",
  "palarchive.org",
  "akkasah.org",
  "smk.dk",
  "kmkg-mra",
  "colbase.nich.go.jp",
  "nich.go.jp",
  "parismuseescollections.paris.fr",
  "smb.museum",
  "mkg-hamburg.de",
  "ngv.vic.gov.au",
  "museodelprado.es",
];

export function isAllowed(url: string): boolean {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    return ALLOWED.some((h) => u.hostname === h || u.hostname.endsWith("." + h));
  } catch {
    return false;
  }
}

export const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
