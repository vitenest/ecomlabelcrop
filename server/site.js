/** Serves the built website and the admin page. PDFs never come here: they are handled in the visitor's browser. */
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';
import { createAdmin } from './admin.js';
import { createSettings } from './settings.js';

const root = path.join(import.meta.dirname, '..');
const dist = path.join(root, 'dist');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
};

function entry(name, body) {
  const type = TYPES[path.extname(name)] ?? 'application/octet-stream';
  return {
    type,
    body,
    etag: `W/"${crypto.createHash('sha1').update(type).update(body).digest('base64url')}"`,
    compress: /text|xml|json|javascript|wasm/.test(type),
    gzip: undefined,
  };
}

export async function createSite({ dataDir, password, vitenestOrigin }) {
  const { render } = await import('../dist-ssr/entry-server.js');
  const template = fs.readFileSync(path.join(root, 'dist-ssr', 'template.html'), 'utf8');
  const settings = createSettings({ dataDir, vitenestOrigin });

  // Everything is kept in memory, so an address can never reach a file outside this list.
  const files = new Map();
  for (const item of fs.readdirSync(dist, { recursive: true, withFileTypes: true })) {
    if (!item.isFile() || item.name.endsWith('.html')) continue;
    const file = path.join(item.parentPath, item.name);
    files.set(`/${path.relative(dist, file).split(path.sep).join('/')}`, entry(file, fs.readFileSync(file)));
  }

  let pages;
  /** Writes all pages again with the saved settings: at the start, and after each change in the admin page. */
  function renderPages() {
    pages = new Map(
      render(template, settings.get()).map(({ slug, html }) => [slug, entry('page.html', Buffer.from(html))]),
    );
  }
  renderPages();

  const admin = createAdmin({ settings, password, onSave: renderPages });

  function send(req, res, status, item, cache) {
    const headers = {
      'Content-Type': item.type,
      'Cache-Control': cache,
      ETag: item.etag,
      Vary: 'Accept-Encoding',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    };
    if (status === 200 && req.headers['if-none-match'] === item.etag) return res.writeHead(304, headers).end();
    let { body } = item;
    if (item.compress && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '')) {
      body = item.gzip ??= zlib.gzipSync(item.body, { level: 9 });
      headers['Content-Encoding'] = 'gzip';
    }
    headers['Content-Length'] = body.length;
    res.writeHead(status, headers).end(req.method === 'HEAD' ? undefined : body);
  }

  async function answer(req, res) {
    if (await admin(req, res)) return;
    if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405, { Allow: 'GET, HEAD' }).end();

    const [address, query] = req.url.split(/\?(.*)/s);
    const page = pages.get(address);
    if (page && address !== '/404') return send(req, res, 200, page, 'no-cache');
    const file = files.get(address);
    if (file) {
      const cache = address.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'public, max-age=3600';
      return send(req, res, 200, file, cache);
    }
    // One address per page: /name, never /name/ or /name.html.
    const name = address.replace(/(\.html|\/)$/, '');
    const target = name === '/index' ? '/' : name;
    if (target !== address && target !== '/404' && pages.has(target)) {
      return res.writeHead(301, { Location: target + (query ? `?${query}` : '') }).end();
    }
    send(req, res, 404, pages.get('/404'), 'no-cache');
  }

  return http.createServer((req, res) => {
    answer(req, res).catch((problem) => {
      console.error(problem);
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Something went wrong. Please try again.');
    });
  });
}
