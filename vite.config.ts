import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json' with { type: 'json' };

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'RADKIT',
        short_name: 'RADKIT',
        description: 'Radiology technician toolkit / Boîte à outils du manipulateur radio',
        lang: 'fr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        background_color: '#F6F8FA',
        theme_color: '#0E5E7E',
        categories: ['medical', 'education', 'productivity'],
        icons: [
          { src: '/pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        // 3D plates: the small thumbnails, the picker's room backdrop and the body mesh are precached;
        // full-size plates are cached the first time they are opened.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,bin}', 'plates/*-thumb.webp', 'plates/room.webp'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/models\//, /^\/api\//, /^\/ocr\//],
        // The request reader's OCR engine (≈8 MB) is only fetched when that tool is used, then kept for offline use.
        globIgnores: ['ocr/**'],
        // The AI runtime (≈15 MB) is fetched only when the diagnosis camera is used, then kept offline.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/plates/'),
            handler: 'CacheFirst',
            options: { cacheName: 'radkit-plates', expiration: { maxEntries: 200 } }
          },
          {
            urlPattern: ({ url }) => url.pathname.endsWith('.wasm'),
            handler: 'CacheFirst',
            options: { cacheName: 'radkit-wasm', expiration: { maxEntries: 4 } }
          },
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/ocr/'),
            handler: 'CacheFirst',
            options: { cacheName: 'radkit-ocr', expiration: { maxEntries: 8 } }
          }
        ]
      }
    })
  ],
  build: { target: 'es2020', sourcemap: false }
});
