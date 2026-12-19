/** Settings that come from the host, or from .env.local on your own computer. */
import path from 'node:path';

try {
  // Never replaces a value that the host has set. There is no such file on the live server.
  process.loadEnvFile(path.join(import.meta.dirname, '..', '.env.local'));
} catch {}

const CODES = {
  VITENEST_KEY: /\bvn_[a-z0-9]{8,64}\b/i,
  GTM_ID: /\bGTM-[A-Z0-9]{4,12}\b/i,
};

/** Takes a whole code snippet or only the key. Only the key is used, so no foreign code can get in. */
export function readCode(name, text = '') {
  const found = text.match(CODES[name])?.[0] ?? '';
  if (text.trim() && !found) console.error(`${name} is set, but holds no valid key, so it is not used.`);
  return found;
}

export const env = {
  port: Number(process.env.PORT) || 3000,
  /** Written into every page, see src/lib/settings.ts. */
  settings: {
    vitenestKey: readCode('VITENEST_KEY', process.env.VITENEST_KEY),
    gtmId: readCode('GTM_ID', process.env.GTM_ID).toUpperCase(),
    vitenestOrigin: process.env.VITENEST_ORIGIN || 'https://vitenest.com',
  },
};
