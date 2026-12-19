// Checks the server. Run "npm run build" first.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { readCode } from '../server/env.js';
import { createSite } from '../server/site.js';

const KEY = 'vn_0123456789abcdef01234567';
const SETTINGS = { vitenestKey: '', gtmId: '', vitenestOrigin: 'https://vitenest.com' };
let site, base;

const listen = (server) =>
  new Promise((done) => server.listen(0, '127.0.0.1', () => done(`http://127.0.0.1:${server.address().port}`)));
const stop = (server) => {
  server?.close();
  server?.closeAllConnections();
};
const get = (address, headers) => fetch(base + address, { redirect: 'manual', headers });

before(async () => {
  site = await createSite(SETTINGS);
  base = await listen(site);
});
after(() => stop(site));

test('serves pages, files, redirects and a real 404', async () => {
  const home = await get('/');
  assert.equal(home.status, 200);
  assert.equal(home.headers.get('content-type'), 'text/html; charset=utf-8');
  assert.equal((await get('/', { 'If-None-Match': home.headers.get('etag') })).status, 304);
  assert.equal((await get('/privacy')).status, 200);
  assert.equal((await get('/favicon.svg')).headers.get('content-type'), 'image/svg+xml');
  assert.equal((await get('/markets/flipkart.webp')).headers.get('content-type'), 'image/webp');
  for (const [from, to] of [
    ['/privacy/?a=1', '/privacy?a=1'],
    ['/privacy.html', '/privacy'],
    ['/index.html', '/'],
  ]) {
    const answer = await get(from);
    assert.equal(answer.status, 301, from);
    assert.equal(answer.headers.get('location'), to);
  }
  for (const address of [
    '/nothing',
    '/404',
    '/admin',
    '//evil.example/',
    '/%2e%2e/package.json',
    '/assets/../../package.json',
  ]) {
    assert.equal((await get(address)).status, 404, address);
  }
});

test('a code can be the whole snippet or only the key', () => {
  assert.equal(
    readCode('VITENEST_KEY', `<script src="https://vitenest.com/embed.js" data-site="${KEY}"></script>`),
    KEY,
  );
  assert.equal(readCode('GTM_ID', "(window,document,'script','dataLayer','GTM-ABC1234');"), 'GTM-ABC1234');
  assert.equal(readCode('GTM_ID'), '');
  assert.equal(readCode('VITENEST_KEY', '<script>alert(1)</script>'), '');
});

test('the codes from the environment are used on every page', async () => {
  const address = '/flipkart-label-cropper';
  assert.ok(!(await (await get(address)).text()).includes('Advertisement'));
  const withCodes = await createSite({ ...SETTINGS, vitenestKey: KEY, gtmId: 'GTM-ABC1234' });
  try {
    const html = await (await fetch((await listen(withCodes)) + address)).text();
    assert.ok(html.includes(KEY) && html.includes('GTM-ABC1234') && html.includes('Advertisement'));
  } finally {
    stop(withCodes);
  }
});
