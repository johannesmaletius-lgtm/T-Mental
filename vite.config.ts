import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { defineConfig } from 'vitest/config'

// Zwei Ausgaben:
//   npm run build          → dist/          die echte App (installierbar, offline)
//   npm run build:preview  → dist-preview/  eine einzelne HTML-Datei zum Herzeigen
export default defineConfig(({ mode }) => {
  const preview = mode === 'preview'
  return {
    base: './',
    build: { outDir: preview ? 'dist-preview' : 'dist', target: 'es2022' },
    plugins: [
      react(),
      VitePWA({
        disable: preview,
        registerType: 'prompt',
        includeAssets: ['icons/*.png'],
        workbox: { globPatterns: ['**/*.{js,css,html,png,svg,webp,woff2,mp3,mp4}'] },
        manifest: {
          name: 'T-Mental',
          short_name: 'T-Mental',
          description: 'Stimmung, Tagebuch, Übungen und Schlaf. Alles bleibt auf deinem Gerät.',
          lang: 'de',
          display: 'standalone',
          orientation: 'portrait',
          start_url: './',
          scope: './',
          background_color: '#1d4d4d',
          theme_color: '#2f6362',
          icons: [
            { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
      }),
      ...(preview ? [viteSingleFile()] : []),
    ],
    test: { include: ['src/**/*.test.ts'], environment: 'node', env: { TZ: 'Europe/Berlin' } },
  }
})
