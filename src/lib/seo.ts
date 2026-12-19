import { PAGES, cropPages, type Page } from './pages';
import { PRESETS } from './platforms';

export const SITE = 'https://ecomlabelcrop.com';
export const NAME = 'EcomLabel Crop';
const SHARE_IMAGE = `${SITE}/share.png`;

const CROP_FEATURES = [
  'Crop shipping labels in bulk',
  'Remove the tax invoice',
  `Export to ${PRESETS.map((preset) => preset.label).join('; ')}`,
  'Works in the browser without upload',
];
const MERGE_FEATURES = ['Merge label PDFs', 'Change the order', 'Rotate files', 'Works in the browser without upload'];

export const urlOf = (page: Page) => SITE + page.slug;

export function structuredData(page: Page): string {
  const publisher = {
    '@type': 'Organization',
    '@id': 'https://vitenest.com/#organization',
    name: 'ViteNest',
    url: 'https://vitenest.com/',
  };
  const graph: object[] = [
    {
      '@type': 'WebSite',
      '@id': `${SITE}/#website`,
      name: NAME,
      alternateName: 'EcomLabelCrop',
      url: `${SITE}/`,
      inLanguage: 'en-IN',
      publisher,
    },
    {
      '@type': 'WebPage',
      '@id': `${urlOf(page)}#page`,
      url: urlOf(page),
      name: page.title,
      description: page.description,
      dateModified: page.updated,
      inLanguage: 'en-IN',
      isPartOf: { '@id': `${SITE}/#website` },
    },
  ];
  if (page.tool !== 'none') {
    graph.push({
      '@type': 'WebApplication',
      name: page.slug === '/' ? NAME : `${page.h1} – ${NAME}`,
      url: urlOf(page),
      description: page.description,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      isAccessibleForFree: true,
      image: SHARE_IMAGE,
      inLanguage: 'en-IN',
      featureList: page.tool === 'merge' ? MERGE_FEATURES : CROP_FEATURES,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      publisher,
    });
  }
  if (page.slug !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: NAME, item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: page.h1, item: urlOf(page) },
      ],
    });
  }
  if (page.faqs.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: page.faqs.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    });
  }
  // "<" could close the script element.
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function headHtml(page: Page): string {
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  return `<title>${title}</title>
    <meta name="description" content="${description}">
    <meta name="keywords" content="${escapeHtml(page.keywords.join(', '))}">
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
    <link rel="canonical" href="${urlOf(page)}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="${NAME}">
    <meta property="og:locale" content="en_IN">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:url" content="${urlOf(page)}">
    <meta property="og:image" content="${SHARE_IMAGE}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${NAME}: crop shipping labels for 4×6 or A4">
    <meta name="twitter:card" content="summary_large_image">
    <script type="application/ld+json" id="structured-data">${structuredData(page)}</script>`;
}

/** The build writes the head of the first page. This keeps it right while moving between pages. */
export function updateHead(page: Page) {
  document.title = page.title;
  const set = (selector: string, attribute: string, value: string) =>
    document.head.querySelector(selector)?.setAttribute(attribute, value);
  set('meta[name="description"]', 'content', page.description);
  set('meta[name="keywords"]', 'content', page.keywords.join(', '));
  set('link[rel="canonical"]', 'href', urlOf(page));
  set('meta[property="og:title"]', 'content', page.title);
  set('meta[property="og:description"]', 'content', page.description);
  set('meta[property="og:url"]', 'content', urlOf(page));
  const data = document.getElementById('structured-data');
  if (data) data.textContent = structuredData(page);
}

export function sitemap(): string {
  const urls = PAGES.map(
    (page) => `  <url>\n    <loc>${urlOf(page)}</loc>\n    <lastmod>${page.updated}</lastmod>\n  </url>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

export function robots(): string {
  return `# Search engines and AI assistants are welcome.\nUser-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;
}

/** A plain summary for AI assistants: https://llmstxt.org */
export function llms(): string {
  const link = (page: Page) => `- [${page.h1}](${urlOf(page)}): ${page.description}`;
  const [home] = PAGES;
  return `# ${NAME}

> Free browser tool that crops marketplace shipping label PDFs for 4×6 inch thermal printers, A6, A5 and A4 paper, and removes the tax invoice. Files are never uploaded. A product of ViteNest.

## How it works

${home.steps?.items.map((step, i) => `${i + 1}. ${step}`).join('\n')}

Output sizes: ${PRESETS.map((preset) => preset.label).join('; ')}.

## Label croppers

${cropPages.map(link).join('\n')}

## More

${PAGES.filter((page) => page.tool !== 'crop')
  .map(link)
  .join('\n')}

## Questions

${home.faqs.map(({ q, a }) => `### ${q}\n\n${a}`).join('\n\n')}
`;
}
