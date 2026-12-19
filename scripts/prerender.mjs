// Runs after "vite build": writes every page as finished HTML, so search engines and AI
// crawlers that do not run JavaScript see all content, and the first view is instant.
import fs from 'node:fs';
import path from 'node:path';

const root = path.join(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const { render, files } = await import('../dist-ssr/entry-server.js');

let template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

// The stylesheet is small. Inside the page it saves a request before the first paint.
template = template.replace(/<link rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/, (_, file) => {
  return `<style>${fs.readFileSync(path.join(dist, file), 'utf8').trim()}</style>`;
});

// The font is only named in the stylesheet. This lets the browser fetch it at once.
const font = fs.readdirSync(path.join(dist, 'assets')).find((file) => file.endsWith('.woff2'));
if (!font) throw new Error('The font is missing');
template = template.replace(
  '<style>',
  `<link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin>\n    <style>`,
);

for (const mark of ['<!--head-->', '<!--app-->', '<style>']) {
  if (!template.includes(mark)) throw new Error(`index.html has no ${mark}`);
}

// The server fills this in again when it starts, with the settings of the host.
fs.writeFileSync(path.join(root, 'dist-ssr', 'template.html'), template);

for (const { slug, html } of render(template)) {
  fs.writeFileSync(path.join(dist, slug === '/' ? 'index.html' : `${slug.slice(1)}.html`), html);
}
for (const [file, text] of Object.entries(files())) fs.writeFileSync(path.join(dist, file), text);

console.log('Wrote all pages, sitemap.xml, robots.txt and llms.txt');
