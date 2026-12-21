/** Turns the app into finished HTML: once while building, and in the server when it starts, with the settings. */
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App';
import { PAGES } from './lib/pages';
import { NAME, headHtml, llms, robots, sitemap } from './lib/seo';
import { adHints } from './lib/ads';
import { settings, type SiteSettings } from './lib/settings';

export function render(template: string, values?: SiteSettings): { slug: string; html: string }[] {
  if (values) Object.assign(settings, values);
  const script = values
    ? `<script>window.__SITE__=${JSON.stringify(values).replace(/</g, '\\u003c')}</script>\n    ` +
      (values.vitenestKey ? `${adHints(values.vitenestOrigin, values.vitenestKey)}\n    ` : '')
    : '';
  const notFound = `<title>Page not found | ${NAME}</title>\n    <meta name="robots" content="noindex">`;
  return [...PAGES.map((page) => ({ slug: page.slug, head: headHtml(page) })), { slug: '/404', head: notFound }].map(
    ({ slug, head }) => {
      const body = renderToString(
        <StrictMode>
          <App path={slug} />
        </StrictMode>,
      );
      return { slug, html: template.replace('<!--head-->', () => script + head).replace('<!--app-->', () => body) };
    },
  );
}

export const files = () => ({ 'sitemap.xml': sitemap(), 'robots.txt': robots(), 'llms.txt': llms() });
