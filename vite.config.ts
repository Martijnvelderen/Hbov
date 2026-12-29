import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { viteSingleFile } from 'vite-plugin-singlefile'

// De naam van de app staat maar op één plek: inhoud/app.json
const app = JSON.parse(readFileSync(new URL('./inhoud/app.json', import.meta.url), 'utf8'))
const naam: Plugin = { name: 'app-naam', transformIndexHtml: h => h.replaceAll('%NAAM%', app.naam).replaceAll('%KORT%', app.korteNaam).replaceAll('%ONDERTITEL%', app.ondertitel) }

export default defineConfig(({ mode }) => ({
  base: './',
  build: mode === 'voorproef' ? { outDir: 'voorproef' } : {},
  plugins: [react(), naam, ...(mode === 'voorproef' ? [viteSingleFile()] : [VitePWA({
    registerType: 'autoUpdate',
    workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'], cleanupOutdatedCaches: true },
    manifest: {
      name: app.naam, short_name: app.korteNaam, description: app.ondertitel, lang: 'nl', display: 'standalone', start_url: './', scope: './',
      background_color: '#fbf3e7', theme_color: '#fbf3e7',
      icons: [{ src: 'icoon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icoon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icoon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
    },
  })])],
}))
