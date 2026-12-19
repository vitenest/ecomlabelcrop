/** Settings that come from the host, or from .env.local on your own computer. */
import path from 'node:path';

const root = path.join(import.meta.dirname, '..');
try {
  process.loadEnvFile(path.join(root, '.env.local')); // never replaces a value that the host has set
} catch {
  // There is no such file on the live server.
}

export const env = {
  port: Number(process.env.PORT) || 3000,
  password: process.env.ADMIN_PASSWORD,
  dataDir: process.env.DATA_DIR || path.join(root, 'data'),
  vitenestOrigin: process.env.VITENEST_ORIGIN || undefined,
};
