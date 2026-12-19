// Checks the built website. Run "npm run build" first.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const dist = path.join(import.meta.dirname, '..', 'dist');
const read = (file) => fs.readFileSync(path.join(dist, file), 'utf8');
const SITE = 'https://ecomlabelcrop.com';

const slugs = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => {
  assert.ok(url.startsWith(`${SITE}/`), url);
  return url.slice(SITE.length);
});
const fileOf = (slug) => (slug === '/' ? 'index.html' : `${slug.slice(1)}.html`);
const pages = slugs.map((slug) => ({ slug, html: read(fileOf(slug)) }));
const first = (html, pattern) => html.match(pattern)?.[1];

test('every page has its own complete search data', () => {
  const seen = { title: new Set(), description: new Set(), h1: new Set() };
  for (const { slug, html } of pages) {
    const values = {
      title: first(html, /<title>(.*?)<\/title>/),
      description: first(html, /<meta name="description" content="(.*?)"/),
      h1: first(html, /<h1[^>]*>(.*?)<\/h1>/),
    };
    for (const [key, value] of Object.entries(values)) {
      assert.ok(value, `${slug} has no ${key}`);
      assert.ok(!seen[key].has(value), `${slug} repeats the ${key} of another page`);
      seen[key].add(value);
    }
    const text = (value) => value.replace(/&\w+;/g, '&');
    assert.ok(text(values.title).length <= 60, `${slug}: title is cut off in search results`);
    assert.ok(text(values.description).length >= 110, `${slug}: description is too short`);
    assert.ok(text(values.description).length <= 160, `${slug}: description is cut off in search results`);
    assert.equal(html.match(/<h1/g).length, 1, slug);
    assert.equal(first(html, /<link rel="canonical" href="(.*?)"/), SITE + slug);
    const data = JSON.parse(first(html, /<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s));
    assert.equal(data['@graph'].find((item) => item['@type'] === 'WebPage').url, SITE + slug);
  }
});

test('all links and files on the pages exist', () => {
  for (const { slug, html } of [...pages, { slug: '/404', html: read('404.html') }]) {
    for (const [, target] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      const file = target === '/' || slugs.includes(target) ? fileOf(target) : target.slice(1);
      assert.ok(fs.existsSync(path.join(dist, file)), `${slug} links to ${target}`);
    }
  }
});

test('every page is linked from the home page', () => {
  for (const slug of slugs) assert.ok(read('index.html').includes(`href="${slug}"`), slug);
});

test('robots, llms.txt and the 404 page are right', () => {
  assert.match(read('robots.txt'), /^Sitemap: https:\/\/ecomlabelcrop\.com\/sitemap\.xml$/m);
  assert.match(read('404.html'), /content="noindex"/);
  for (const slug of slugs) assert.ok(read('llms.txt').includes(`(${SITE}${slug})`), slug);
});

test('the PDF worker is a .js file, because many servers send .mjs with a type browsers refuse', () => {
  const assets = fs.readdirSync(path.join(dist, 'assets'));
  assert.deepEqual(
    assets.filter((file) => file.endsWith('.mjs')),
    [],
  );
  assert.ok(assets.some((file) => /^pdf\.worker.*\.js$/.test(file)));
});
