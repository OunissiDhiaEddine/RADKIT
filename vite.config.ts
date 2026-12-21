import { existsSync, readdirSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json' with { type: 'json' };

const BANNER = '/*! RADKIT © 2026 Dhia Eddine Ounissi. All rights reserved. Unauthorised copying, redistribution or hosting is prohibited. */';

/**
 * Lists the protected files (served only to approved users, see middleware.js) in
 * /protected-files.json, so the app can keep them for offline use once access is granted.
 */
function protectedFileList(): Plugin {
  return {
    name: 'radkit-protected-files',
    apply: 'build',
    generateBundle(_options, bundle) {
      const app = Object.keys(bundle)
        .filter((f) => f.startsWith('assets/p/'))
        .map((f) => `/${f}`)
        .sort();
      const plates = (existsSync('public/plates') ? readdirSync('public/plates') : [])
        .filter((f) => f.endsWith('-thumb.webp') || f === 'room.webp')
        .map((f) => `/plates/${f}`)
        .concat((existsSync('public/refs') ? readdirSync('public/refs') : []).filter((f) => f.endsWith('.webp')).map((f) => `/refs/${f}`))
        .sort();
      this.emitFile({ type: 'asset', fileName: 'protected-files.json', source: JSON.stringify({ app, plates }) });
    }
  };
}

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [
    react(),
    protectedFileList(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['radkit-icon.svg', 'favicon.ico', 'apple-touch-icon.png'],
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
        // Only the public shell is precached. The protected part (assets/p: app code and 3D body mesh,
        // plates, models) is refused until the user is approved, so it is cached at run time instead,
        // and src/lib/offline.ts fills these caches in the background once access is granted.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/models\//, /^\/api\//, /^\/ocr\//, /^\/licenses\.txt$/],
        // The request reader's OCR engine (≈8 MB) is only fetched when that tool is used, then kept for offline use.
        globIgnores: ['ocr/**', 'assets/p/**', 'protected-files.json'],
        // The AI runtime (≈15 MB) is fetched only when the diagnosis camera is used, then kept offline.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/assets/p/'),
            handler: 'CacheFirst',
            options: { cacheName: 'radkit-app' }
          },
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/refs/'),
            handler: 'CacheFirst',
            options: { cacheName: 'radkit-plates', expiration: { maxEntries: 400 } }
          },
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/plates/'),
            handler: 'CacheFirst',
            options: { cacheName: 'radkit-plates', expiration: { maxEntries: 400 } }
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
  build: {
    target: 'es2020',
    sourcemap: false,
    rollupOptions: {
      output: {
        // The entry chunk (sign-in screens) stays public; every chunk loaded later is protected.
        chunkFileNames: 'assets/p/[name]-[hash].js',
        assetFileNames: (asset) =>
          /\.bin$/.test(asset.names?.[0] ?? '') ? 'assets/p/[name]-[hash][extname]' : 'assets/[name]-[hash][extname]',
        postBanner: BANNER
      }
    }
  }
});
