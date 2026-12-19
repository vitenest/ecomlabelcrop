// Checks the server and the admin page. Run "npm run build" first.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { createSite } from '../server/site.js';

const PASSWORD = 'only-for-this-test';
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ecomlabel-'));
const KEY = 'vn_0123456789abcdef01234567';
let site, vitenest, base, cookie;

const listen = (server) =>
  new Promise((done) => server.listen(0, '127.0.0.1', () => done(`http://127.0.0.1:${server.address().port}`)));
const get = (address, headers) => fetch(base + address, { redirect: 'manual', headers });
const post = (address, fields, headers = {}) =>
  fetch(base + address, {
    method: 'POST',
    redirect: 'manual',
    body: new URLSearchParams(fields),
    headers: { Origin: base, ...(cookie && { Cookie: cookie }), ...headers },
  });

before(async () => {
  // Stands in for ViteNest, so the test needs no internet.
  vitenest = http.createServer((req, res) =>
    res.end('{"slots":[{"key":"top-phone","ads":[{}]},{"key":"popup-phone","ads":[]}]}'),
  );
  const vitenestOrigin = await listen(vitenest);
  site = await createSite({ dataDir, password: PASSWORD, vitenestOrigin });
  base = await listen(site);
});
after(() => {
  for (const server of [site, vitenest]) {
    server?.close();
    server?.closeAllConnections();
  }
  fs.rmSync(dataDir, { recursive: true });
});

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
  for (const address of ['/nothing', '/404', '//evil.example/', '/%2e%2e/package.json', '/assets/../../package.json']) {
    assert.equal((await get(address)).status, 404, address);
  }
});

test('the admin page needs the password', async () => {
  assert.match(await (await get('/admin')).text(), /Sign in/);
  await post('/admin/save', { vitenestKey: KEY });
  assert.ok(!(await (await get('/')).text()).includes(KEY), 'saved without signing in');
  assert.equal((await post('/admin/login', { password: 'wrong' })).status, 401);
  assert.equal((await post('/admin/login', { password: PASSWORD }, { Origin: 'https://evil.example' })).status, 403);

  const answer = await post('/admin/login', { password: PASSWORD });
  assert.equal(answer.status, 303);
  assert.match(answer.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/);
  cookie = answer.headers.get('set-cookie').split(';')[0];
});

test('pasted codes are saved, used on the pages at once, and can be removed', async () => {
  const page = async () => (await get('/flipkart-label-cropper')).text();
  assert.ok(!(await page()).includes('Advertisement'));

  const bad = await post('/admin/save', { vitenestKey: '<script>alert(1)</script>', gtmId: '' });
  assert.equal(bad.status, 400);
  assert.ok(!(await bad.text()).includes('<script>alert'));

  const saved = await post('/admin/save', {
    vitenestKey: `<script async src="https://vitenest.com/embed.js" data-site="${KEY}"></script>`,
    gtmId: "<script>(window,document,'script','dataLayer','GTM-ABC1234');</script>",
  });
  assert.equal(saved.status, 303);
  const html = await page();
  assert.ok(html.includes(KEY) && html.includes('GTM-ABC1234') && html.includes('Advertisement'));
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dataDir, 'settings.json'))), {
    vitenestKey: KEY,
    gtmId: 'GTM-ABC1234',
  });

  const admin = await (await get('/admin', { Cookie: cookie })).text();
  assert.match(admin, /Connected to ViteNest\. 2 of 16/);
  assert.match(admin, /Ad running[\s\S]*No ad yet/);

  await post('/admin/save', { vitenestKey: '', gtmId: '' });
  assert.ok(!(await page()).includes('Advertisement'));
});

test('signing out ends the session', async () => {
  await post('/admin/logout', {});
  assert.match(await (await get('/admin', { Cookie: cookie })).text(), /Sign in/);
});

test('five wrong passwords block more tries', async () => {
  for (let i = 0; i < 5; i++) assert.equal((await post('/admin/login', { password: 'wrong' })).status, 401);
  assert.equal((await post('/admin/login', { password: PASSWORD })).status, 429);
});
