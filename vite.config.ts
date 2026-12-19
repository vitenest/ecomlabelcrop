import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { env } from './server/env.js'

/** The codes from .env.local, while working on the site with "npm run dev". */
const siteSettings: Plugin = {
  name: 'site-settings',
  apply: 'serve',
  transformIndexHtml: () => [
    { tag: 'script', children: `window.__SITE__=${JSON.stringify(env.settings)}`, injectTo: 'head-prepend' },
  ],
}

export default defineConfig(({ command }) => ({
  plugins: [react(), tailwindcss(), siteSettings],
  // The server bundle holds everything it needs, so the live server has no packages to install.
  ssr: command === 'build' ? { noExternal: true } : {},
}))
