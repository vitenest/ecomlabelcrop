# EcomLabel Crop

Crops marketplace shipping label PDFs for 4×6 thermal and A4 printing, in the browser. Live at https://ecomlabelcrop.com

```
npm install
npm run dev      # work on the site
npm run build    # writes every page as finished HTML into dist
npm start        # runs the built site, like the live server
npm test         # checks the label detection, the built site and the admin page, so build first
```

## Admin page: ads and Tag Manager

`/admin` is where you paste the codes. Nothing is fixed in the website's code, and a change is live at once.

- **ViteNest code:** ViteNest (https://vitenest.com) is the parent company. Its admin panel holds the ads of all its
  websites: ad code from any network, images or videos. Connect `ecomlabelcrop.com` there and paste the code it gives you.
- **Google Tag Manager:** paste the code or the `GTM-` ID. For page views after the first one, use the "History Change"
  trigger, because moving between pages does not reload the site.

The page lists every ad place with the slot name and size to create in ViteNest, and shows which ones exist and have an ad.
The list itself is in `src/lib/ad-slots.json`. A place without a running ad closes itself. Phone slots are used below 768 px.
`npm run dev` without a ViteNest key shows grey boxes in the ad places.

## Going live

The Docker image listens on port 80. Set these on the host:

1. `ADMIN_PASSWORD`, at least 10 characters. Without it the admin page is off.
2. Permanent storage at `/data`. Without it the saved codes are lost with each new version.

On your own computer, put `ADMIN_PASSWORD` in `.env.local`. The codes are then saved in the `data` folder.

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
