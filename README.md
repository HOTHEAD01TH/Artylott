# Artylott

A search desk for the open art collections: one query reaches twenty-two museum,
library and archive APIs at once, and the answers land on one sheet with the
rights, the holding institution and a Chicago citation on every plate.

Built with Next.js 16 (App Router), Tailwind CSS v4, beUI components and Motion.

```
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

Optional, for steadier service than the shared demo keys:

```bash
cp .env.example .env.local
# SMITHSONIAN_KEY=...
# EUROPEANA_KEY=...
```

## What is here

| Path | What it does |
| --- | --- |
| `/` | The front page: what Artylott is, the live shelf, the five rights states, and the limits. |
| `/library` | The desk: search, filters, the interleaved sheet, the record panel, the plate viewer. |
| `/library/saved` | Plates kept in this browser, with citation copy, a `.zip` set (images + manifest with sha-256 + citations), and a metadata export. |
| `/library/recent` | Searches run on this device. |
| `/library/sources` | Every live collection and every link-out, filterable. |

The app is a client-heavy dashboard over a small server layer:

- `src/lib/art/adapters/*` — one adapter per collection. Each folds its API's
  answer into the single `ArtItem` shape in `types.ts`.
- `src/lib/art/aggregate.ts` — runs adapters in parallel, interleaves the
  results round-robin, folds near-duplicates, and records what each source
  answered.
- `src/app/api/search` — the aggregation endpoint, with a 90-second cache.
- `src/app/api/image`, `src/app/api/download` — an allowlisted relay for hosts
  that refuse hotlinks or page downloads.
- `src/lib/use-search.ts` — paging, dedupe, and a second attempt in the browser
  for sources whose WAF refuses a server request.

## Sources

Searched live: the Met, Art Institute of Chicago, Cleveland Museum of Art, V&A,
Rijksmuseum (Linked Art), SMK, Minneapolis Institute of Art, Princeton, Yale
LUX, Science Museum Group, Library of Congress, Wellcome Collection, the
Smithsonian, Internet Archive, Harvard Library, David Rumsey, Europeana, Japan
Search, K-samsök, Openverse (Brooklyn, NYPL, Nordic, more), Flickr's open
licences, and Wikimedia Commons.

A further set — Getty, NGA, British Museum, Louvre, Tate, MoMA, Prado, Paris
Musées, Gallica, NYPL, DigitalNZ, Trove, Finna, DDB, BHL, JSTOR and others —
have no API a page may call or keep images behind a sign-in. The desk carries
the query across and opens them in a new tab.

## Rights

Every source's statement is folded into one of five states: public domain, open
licence, reuse with conditions, in copyright, or unclear. The sheet can be
filtered to what is open to reuse or to the public domain only. The label is
read mechanically from each record and is only as good as that metadata — the
collection's own record has the final word.

## Limits

- Images stay with the institutions that hold them; Artylott hosts nothing.
- Saved plates and history live in this browser's storage only. There is no account.
- A search is sent, as typed, to every collection left switched on. Switch
  collections off before searching a name that should not leave the machine.
