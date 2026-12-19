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
network, images or videos. Connect `ecomlabelcrop.com` there, and add a slot with exactly these names and sizes for the
places you want to use. A place without a running ad closes itself. Phone slots are used below 768 px.

| Slot | Size | Where | Device |
| --- | --- | --- | --- |
| `top-desktop` | 728 × 90 | Above the tool | Desktop |
| `top-phone` | 320 × 50 | Above the tool | Phone |
| `above-download` | 300 × 50 | Above the download button | All |
| `below-download` | 300 × 250 | Below the download button | All |
| `popup-desktop` | 336 × 280 | In the download sheet | Desktop |
| `popup-phone` | 300 × 250 | In the download sheet | Phone |
| `below-tool-desktop` | 728 × 90 | Below the tool | Desktop |
| `below-tool-phone` | 320 × 100 | Below the tool | Phone |
| `in-content-desktop` | 728 × 90 | In the text | Desktop |
| `in-content-phone` | 300 × 250 | In the text | Phone |
| `questions-desktop` | 728 × 90 | Before the questions | Desktop |
| `questions-phone` | 300 × 250 | Before the questions | Phone |
| `footer-desktop` | 728 × 90 | End of the page | Desktop |
| `footer-phone` | 320 × 100 | End of the page | Phone |
| `left-rail` | 160 × 600 | Left of the tool | Wide screens |
| `right-rail` | 160 × 600 | Right of the tool | Wide screens |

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
