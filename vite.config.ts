import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const base = process.env.VITE_BASE_PATH || '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'icon-maskable.svg'],
      manifest: {
        name: 'Rekrutacja SG / Policja 2027',
        short_name: 'Rekrutacja v2',
        description:
          'Asystent przygotowań do rekrutacji do Straży Granicznej (NwOSG, MOSG, POSG) oraz Policji (KSP) — testy wiedzy, sprawność fizyczna, dokumenty, terminarz i kalendarz.',
        theme_color: '#101b23',
        background_color: '#101b23',
        display: 'standalone',
        orientation: 'portrait-primary',
        lang: 'pl',
        start_url: base,
        scope: base,
        icons: [
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
          {
            src: 'icon-maskable.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2}'],
        runtimeCaching: [],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    globals: true,
  },
} as never);
