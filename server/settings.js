/** The codes the owner pastes in the admin page, kept in one small file outside the website's code. */
import fs from 'node:fs';
import path from 'node:path';

const FIELDS = {
  vitenestKey: {
    pattern: /\bvn_[a-z0-9]{8,64}\b/i,
    error: 'No ViteNest site key found. Paste the whole code, or the key that starts with vn_.',
  },
  gtmId: {
    pattern: /\bGTM-[A-Z0-9]{4,12}\b/i,
    error: 'No Tag Manager ID found. Paste the whole code, or the ID that starts with GTM-.',
  },
};

/** Takes a whole code snippet or only the key. Only the key is kept, so no foreign code can get in. */
export function readField(name, pasted) {
  const text = String(pasted ?? '').trim();
  if (!text) return { value: '' };
  const { pattern, error } = FIELDS[name];
  const found = text.match(pattern)?.[0];
  if (!found) return { value: '', error };
  return { value: name === 'gtmId' ? found.toUpperCase() : found };
}

export function createSettings({ dataDir, vitenestOrigin = 'https://vitenest.com' }) {
  const file = path.join(dataDir, 'settings.json');
  let saved = {};
  try {
    saved = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (problem) {
    if (problem.code !== 'ENOENT') console.error(`Could not read ${file}: ${problem.message}`);
  }
  const clean = (values) =>
    Object.fromEntries(Object.keys(FIELDS).map((name) => [name, readField(name, values[name]).value]));
  let current = clean(saved);

  return {
    get: () => ({ ...current, vitenestOrigin }),
    save(values) {
      const next = clean(values);
      fs.mkdirSync(dataDir, { recursive: true });
      // Written beside the old file and then swapped, so a crash never leaves half a file.
      fs.writeFileSync(`${file}.new`, JSON.stringify(next, null, 2));
      fs.renameSync(`${file}.new`, file);
      current = next;
    },
  };
}
