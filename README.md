# EcomLabel Crop

Crops marketplace shipping label PDFs for 4×6 thermal and A4 printing, in the browser. Live at https://ecomlabelcrop.com

```
npm install
npm run dev      # work on the site
npm run build    # writes every page as finished HTML into dist
npm start        # runs the built site, like the live server
npm test         # checks the label detection, the built site and the server, so build first
```

## Ads and Tag Manager

Set these in the environment settings of the host, then restart or redeploy. Both are optional, and each can be the whole
code or only the key. On your own computer, put them in `.env.local` (see `.env.example`).

| Name | Value |
| --- | --- |
| `VITENEST_KEY` | The ViteNest site key, starting with `vn_`. Without it there are no ads. |
| `GTM_ID` | The Google Tag Manager ID, starting with `GTM-`. |

ViteNest (https://vitenest.com) is the parent company. Its admin panel holds the ads of all its websites: ad code from any
network, images or videos, for PC, tablet and mobile. After the key is live, click "Find ad places" there once. It adds
the places below that are not standard places of ViteNest. The standard places work here too. A place without a running ad closes itself.

| Place | Where | PC and tablet | Mobile |
| --- | --- | --- | --- |
| `above-tool` | Above the tool | 728 × 90 | 320 × 50 |
| `above-download` | Above the download button | 300 × 50 | 300 × 50 |
| `below-download` | Below the download button | 300 × 250 | 300 × 250 |
| `download-popup` | In the download sheet | 336 × 280 | 300 × 250 |
| `below-tool` | Below the tool | 728 × 90 | 320 × 100 |
| `in-text` | After the steps | 728 × 90 | 300 × 250 |
| `before-questions` | Before the questions | 728 × 90 | 300 × 250 |
| `page-end` | End of the page | 728 × 90 | 320 × 100 |
| `sidebar` | Left and right of the tool | 160 × 600 | – |

The sidebar places only show on PC screens from 1200 px wide. Use either `above-tool` or the standard place "Top of the page",
which this site shows below the "Crop label" button, and either `page-end` or "Above the footer", because those two sit close together.

The list comes from `src/lib/ad-slots.json`. `npm run dev` without a key shows grey boxes in the ad places. In Tag Manager,
use the "History Change" trigger for page views after the first one, because moving between pages does not reload the site.

## Going live

The Docker image listens on port 80 and stores nothing, so it needs no permanent storage.

## Search engines and AI assistants

- `src/lib/pages.ts` holds the address, title, description, keywords, text and questions of every page. A new entry there
  also appears in the menus, `sitemap.xml` and `llms.txt`. Change `updated` when you change a text.
- `src/lib/seo.ts` makes the search data, sitemap, robots.txt and llms.txt.
- `src/lib/webmcp.ts` lets AI assistants in the browser use the cropper (WebMCP, still a trial in Chrome).
- `scripts/prerender.mjs` writes the pages at build time. `server/site.js` serves them, with a real 404 for unknown
  addresses.

## How labels are found

`src/lib/detect.ts` looks for the invoice title ("Tax Invoice", "Bill of Supply" and similar), keeps what is printed above it
and trims the white space. Pages with only an invoice are left out. Scans without text use the top half of the page.
`src/lib/pdf.ts` reads, cuts and places the labels.
