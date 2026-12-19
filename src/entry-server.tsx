/** Used only while building, by scripts/prerender.mjs. */
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App';
import { PAGES } from './lib/pages';
import { NAME, headHtml, llms, robots, sitemap } from './lib/seo';

const body = (path: string) =>
  renderToString(
    <StrictMode>
      <App path={path} />
    </StrictMode>
  );

export function render(): { file: string; head: string; body: string }[] {
  return [
    ...PAGES.map((page) => ({
      file: page.slug === '/' ? 'index.html' : `${page.slug.slice(1)}.html`,
      head: headHtml(page),
      body: body(page.slug),
    })),
    {
      file: '404.html',
      head: `<title>Page not found | ${NAME}</title>\n    <meta name="robots" content="noindex">`,
      body: body('/404'),
    },
  ];
}

export const files = () => ({ 'sitemap.xml': sitemap(), 'robots.txt': robots(), 'llms.txt': llms() });
