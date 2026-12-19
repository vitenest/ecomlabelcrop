import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { createAdmin } from './server/admin.js'
import { env } from './server/env.js'
import { createSettings } from './server/settings.js'

/** The admin page and its settings, also while working on the site with "npm run dev". */
function adminPage(): Plugin {
  const settings = createSettings(env)
  return {
    name: 'admin-page',
    apply: 'serve',
    configureServer(server) {
      const admin = createAdmin({ settings, password: env.password })
      server.middlewares.use((req, res, next) => {
        admin(req, res).then((done) => done || next(), next)
      })
    },
    transformIndexHtml: () => [
      { tag: 'script', children: `window.__SITE__=${JSON.stringify(settings.get())}`, injectTo: 'head-prepend' },
    ],
  }
}

export default defineConfig(({ command }) => ({
  plugins: [react(), tailwindcss(), adminPage()],
  // The server bundle holds everything it needs, so the live server has no packages to install.
  ssr: command === 'build' ? { noExternal: true } : {},
}))
