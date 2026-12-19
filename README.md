# EcomLabel Crop

Crops marketplace shipping label PDFs for 4×6 thermal and A4 printing, in the browser. Live at https://ecomlabelcrop.com

```
npm install
npm run dev      # work on the site
npm run build    # writes every page as finished HTML into dist
npm test         # checks the label detection and the built site, so build first
```

## Ads

Ads come from the ad manager of ViteNest (https://vitenest.com/admin).

1. **Connect site** with the domain `ecomlabelcrop.com`.
2. **Add slot** for each row below. Choose the placement where you put the tag yourself ("manual"). The slot key is made
   from the name, so use exactly these names.
3. Give the site key to the build as `VITE_VITENEST_SITE_KEY` (a Docker build argument, or `.env.local` on your computer),
   and build again.

| Slot name | Size | Where |
| --- | --- | --- |
| `below-tool` | 728 × 90 | Under the cropper, tablet and desktop |
| `below-tool-mobile` | 320 × 100 | Under the cropper, phones |
| `in-content` | 300 × 250 | In the text, all devices |
| `sidebar` | 300 × 600 | Beside the text, desktop |
| `footer` | 728 × 90 | End of the page, tablet and desktop |
| `footer-mobile` | 320 × 100 | End of the page, phones |

Without a key there are no ad spaces. A slot without a running ad closes itself. After this, ads are changed only in the
admin panel, without a new build. The key is public and works only on this domain.

## Search engines and AI assistants

- `src/lib/pages.ts` holds the address, title, description, keywords, text and questions of every page. A new entry there
  also appears in the menus, `sitemap.xml` and `llms.txt`. Change `updated` when you change a text.
- `src/lib/seo.ts` makes the search data, sitemap, robots.txt and llms.txt.
- `src/lib/webmcp.ts` lets AI assistants in the browser use the cropper (WebMCP, still a trial in Chrome).
- `scripts/prerender.mjs` writes the pages at build time. `nginx.conf` serves them, with a real 404 for unknown addresses.

## How labels are found

`src/lib/detect.ts` looks for the invoice title ("Tax Invoice", "Bill of Supply" and similar), keeps what is printed above it
and trims the white space. Pages with only an invoice are left out. Scans without text use the top half of the page.
`src/lib/pdf.ts` reads, cuts and places the labels.
