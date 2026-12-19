/** The admin page at /admin: plain forms, no scripts. Used by the live server and by "npm run dev". */
import crypto from 'node:crypto';
import fs from 'node:fs';
import { readField } from './settings.js';

const SITE = 'https://ecomlabelcrop.com';
const COOKIE = 'ec_admin';
const SESSION_HOURS = 8;
const MIN_PASSWORD = 10;
const MAX_TRIES = 5;
const TRY_MINUTES = 15;

const { places, rails } = JSON.parse(fs.readFileSync(new URL('../src/lib/ad-slots.json', import.meta.url), 'utf8'));
const SLOTS = [];
for (const { where, phone, desktop } of Object.values(places)) {
  if (phone.slot === desktop.slot) SLOTS.push({ ...desktop, where, device: 'All devices' });
  else SLOTS.push({ ...desktop, where, device: 'Desktop' }, { ...phone, where, device: 'Phone' });
}
for (const rail of Object.values(rails)) SLOTS.push({ ...rail, device: 'Wide screens' });

const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

const STYLE = `
:root{color-scheme:light}*{box-sizing:border-box}
body{margin:0;background:#fff;color:#171717;font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
header{border-bottom:1px solid #dcdcdc}header div{display:flex;align-items:center;gap:10px;height:80px}
header div,main{max-width:720px;margin:0 auto;padding-left:16px;padding-right:16px}
header a{display:flex;align-items:center;gap:10px;color:inherit;text-decoration:none;font-weight:800;font-size:20px}header form{margin-left:auto}
main{padding-top:40px;padding-bottom:64px}main.narrow{max-width:392px}
h1{font-size:24px;line-height:1.3;margin:0 0 24px}h2{font-size:18px;margin:48px 0 4px}
label{display:block;font-weight:600}p{margin:4px 0;color:#636363}.field{margin-bottom:28px}
input,textarea{display:block;width:100%;margin-top:8px;padding:11px 12px;border:1px solid #a3a3a3;border-radius:8px;font:inherit;background:#fff;color:inherit}
textarea{font:14px/1.5 ui-monospace,Consolas,monospace;min-height:84px;resize:vertical}
:focus-visible{outline:2px solid #171717;outline-offset:2px}
button{min-height:48px;padding:0 24px;border:0;border-radius:8px;background:#111;color:#fff;font:600 16px system-ui,sans-serif;cursor:pointer}
button.plain{min-height:40px;padding:0 4px;background:none;color:#111;font-size:14px;font-weight:500}
.note{padding:12px 16px;border-radius:8px;margin:0 0 24px;color:#171717;background:#f5f5f5}.note.bad{background:#e8e8e8;color:#111;font-weight:600}
.error{color:#111;font-weight:600}.scroll{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:14px;margin-top:16px}
th,td{text-align:left;padding:10px 12px 10px 0;border-bottom:1px solid #e6e6e6;white-space:nowrap}th{color:#636363;font-weight:500}
code{font:13px ui-monospace,Consolas,monospace;user-select:all}.on{color:#111;font-weight:600}.off{color:#636363}
`;

function layout({ title, narrow, signedIn, body }) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${title} | EcomLabel Crop</title><link rel="icon" href="/favicon.svg"><style>${STYLE}</style></head>
<body><header><div><a href="/"><img src="/favicon.svg" alt="" width="48" height="48">EcomLabel Crop</a>${
    signedIn ? '<form method="post" action="/admin/logout"><button class="plain">Sign out</button></form>' : ''
  }</div></header>
<main${narrow ? ' class="narrow"' : ''}><h1>${title}</h1>${body}</main></body></html>`;
}

const loginPage = (error) =>
  layout({
    title: 'Sign in',
    narrow: true,
    body: `<form method="post" action="/admin/login"><div class="field"><label for="password">Password</label>
<input id="password" name="password" type="password" autocomplete="current-password" required autofocus>
${error ? `<p class="error" role="alert">${error}</p>` : ''}</div><button>Sign in</button></form>`,
  });

const noPasswordPage = () =>
  layout({
    title: 'Admin is off',
    narrow: true,
    body: `<p>Set <code>ADMIN_PASSWORD</code> (at least ${MIN_PASSWORD} characters) on the server, then restart it.</p>`,
  });

/** Asks ViteNest which slots this key has, the same way a visitor's browser does. */
async function checkVitenest({ vitenestKey, vitenestOrigin }) {
  try {
    const answer = await fetch(`${vitenestOrigin}/embed/${vitenestKey}`, {
      headers: { Origin: SITE },
      signal: AbortSignal.timeout(5000),
    });
    if (answer.status === 404) return { problem: 'ViteNest does not know this key, or the site is paused there.' };
    if (answer.status === 403) return { problem: 'This key belongs to another website in ViteNest.' };
    if (!answer.ok) return { problem: `ViteNest answered with error ${answer.status}. Try again later.` };
    const { slots } = await answer.json();
    return { slots: new Map(slots.map((slot) => [slot.key, slot.ads.length])) };
  } catch {
    return { problem: 'ViteNest could not be reached just now. Your key is still saved.' };
  }
}

function slotTable({ problem, slots }) {
  const state = (name) => {
    if (!slots) return '';
    if (!slots.has(name)) return '<td class="off">Not created</td>';
    return slots.get(name) ? '<td class="on">Ad running</td>' : '<td>No ad yet</td>';
  };
  const made = slots && SLOTS.filter(({ slot }) => slots.has(slot)).length;
  const summary = problem
    ? `<p class="note bad" role="status" style="margin-top:16px">${problem}</p>`
    : slots
      ? `<p class="note" role="status" style="margin-top:16px">Connected to ViteNest. ${made} of ${SLOTS.length} ad places are created there.</p>`
      : '';
  return `<h2>Ad places</h2>
<p>In the <a href="https://vitenest.com/admin" target="_blank" rel="noopener">ViteNest admin panel</a>, add a slot with exactly this name and size, and choose the placement where you put the tag yourself. Then give it ad code, an image or a video. You only need the places you want to use.</p>
${summary}<div class="scroll"><table><thead><tr><th>Slot name</th><th>Size</th><th>Where</th><th>Device</th>${slots ? '<th>ViteNest</th>' : ''}</tr></thead><tbody>
${SLOTS.map((s) => `<tr><td><code>${s.slot}</code></td><td>${s.width} × ${s.height}</td><td>${s.where}</td><td>${s.device}</td>${state(s.slot)}</tr>`).join('\n')}
</tbody></table></div>`;
}

async function settingsPage({ settings, values, errors = {}, message, failure }) {
  const shown = values ?? settings;
  const field = (
    name,
    label,
    hint,
    placeholder,
  ) => `<div class="field"><label for="${name}">${label}</label><p>${hint}</p>
<textarea id="${name}" name="${name}" spellcheck="false" placeholder="${escapeHtml(placeholder)}">${escapeHtml(shown[name])}</textarea>
${errors[name] ? `<p class="error" role="alert">${errors[name]}</p>` : ''}</div>`;
  const check = settings.vitenestKey ? await checkVitenest(settings) : {};
  return layout({
    title: 'Ads and tracking',
    signedIn: true,
    body: `${message ? `<p class="note" role="status">${message}</p>` : ''}${failure ? `<p class="note bad" role="alert">${failure}</p>` : ''}
<form method="post" action="/admin/save">
${field('vitenestKey', 'ViteNest code', 'Paste the code from ViteNest, or only the site key. Leave it empty to show no ads.', '<script async src="https://vitenest.com/embed.js" data-site="vn_..."></script>')}
${field('gtmId', 'Google Tag Manager', 'Paste the Tag Manager code, or only the ID. Leave it empty to turn it off.', 'GTM-XXXXXXX')}
<button>Save</button></form>${slotTable(check)}`,
  });
}

async function readForm(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 20_000) return new URLSearchParams();
  }
  return new URLSearchParams(body);
}

/** Forms may only be sent from this website itself. */
function fromThisSite(req) {
  const site = req.headers['sec-fetch-site'];
  if (site) return site === 'same-origin';
  try {
    return new URL(req.headers.origin).host === req.headers.host;
  } catch {
    return false;
  }
}

const digest = (text) => crypto.createHash('sha256').update(text).digest();

export function createAdmin({ settings, password = '', onSave = () => {} }) {
  const sessions = new Map(); // token -> time it ends. A restart signs everybody out.
  const tries = new Map(); // visitor -> { count, until }
  const ready = password.length >= MIN_PASSWORD;

  function send(res, status, html) {
    res.writeHead(status, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy':
        "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
      'X-Frame-Options': 'DENY',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'same-origin',
      'X-Robots-Tag': 'noindex',
    });
    res.end(html);
  }
  const redirect = (res, to, cookie) =>
    res.writeHead(303, { Location: to, 'Cache-Control': 'no-store', ...(cookie && { 'Set-Cookie': cookie }) }).end();

  const tokenOf = (req) => req.headers.cookie?.match(/(?:^|;\s*)ec_admin=([a-f0-9]+)/)?.[1];
  const isSignedIn = (req) => (sessions.get(tokenOf(req)) ?? 0) > Date.now();
  const cookie = (req, value, seconds) =>
    `${COOKIE}=${value}; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=${seconds}` +
    (String(req.headers['x-forwarded-proto']).startsWith('https') ? '; Secure' : '');

  async function login(req, res) {
    const now = Date.now();
    // The last address is the one our own proxy saw. Earlier ones can be made up by the visitor.
    const visitor = req.headers['x-forwarded-for']?.split(',').pop().trim() || req.socket.remoteAddress;
    for (const [key, entry] of tries) if (entry.until < now) tries.delete(key);
    for (const [key, until] of sessions) if (until < now) sessions.delete(key);

    const entry = tries.get(visitor) ?? { count: 0, until: now + TRY_MINUTES * 60_000 };
    if (entry.count >= MAX_TRIES) {
      return send(res, 429, loginPage(`Too many tries. Wait ${TRY_MINUTES} minutes, then try again.`));
    }
    // Counted before the answer is known, so many requests at once do not get extra tries.
    entry.count += 1;
    tries.set(visitor, entry);
    const given = (await readForm(req)).get('password') ?? '';
    if (!crypto.timingSafeEqual(digest(given), digest(password))) return send(res, 401, loginPage('Wrong password.'));

    tries.delete(visitor);
    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, now + SESSION_HOURS * 3_600_000);
    redirect(res, '/admin', cookie(req, token, SESSION_HOURS * 3600));
  }

  async function save(req, res) {
    const form = await readForm(req);
    const values = { vitenestKey: form.get('vitenestKey') ?? '', gtmId: form.get('gtmId') ?? '' };
    const errors = {};
    for (const name of Object.keys(values)) {
      const { error } = readField(name, values[name]);
      if (error) errors[name] = error;
    }
    if (Object.keys(errors).length) {
      return send(res, 400, await settingsPage({ settings: settings.get(), values, errors }));
    }
    try {
      settings.save(values);
    } catch (problem) {
      console.error('Could not save the settings:', problem.message);
      const failure = 'Not saved: the server cannot write to its data folder. Check that storage is connected to it.';
      return send(res, 500, await settingsPage({ settings: settings.get(), values, failure }));
    }
    onSave();
    redirect(res, '/admin?saved');
  }

  /** Answers /admin addresses and returns true. Returns false for everything else. */
  return async function handleAdmin(req, res) {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname !== '/admin' && !url.pathname.startsWith('/admin/')) return false;

    if (!ready) send(res, 503, noPasswordPage());
    else if (req.method === 'POST') {
      if (!fromThisSite(req)) send(res, 403, loginPage('Request blocked. Open this page again and retry.'));
      else if (url.pathname === '/admin/login') await login(req, res);
      else if (!isSignedIn(req)) redirect(res, '/admin');
      else if (url.pathname === '/admin/save') await save(req, res);
      else {
        sessions.delete(tokenOf(req));
        redirect(res, '/admin', cookie(req, '', 0));
      }
    } else if (url.pathname !== '/admin') redirect(res, '/admin');
    else if (!isSignedIn(req)) send(res, 200, loginPage());
    else {
      const message = url.searchParams.has('saved') ? 'Saved. The website uses it now.' : '';
      send(res, 200, await settingsPage({ settings: settings.get(), message }));
    }
    return true;
  };
}
