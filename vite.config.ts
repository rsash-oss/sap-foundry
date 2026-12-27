import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/sap-foundry/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon.svg',
        'icons/apple-touch-icon.png',
        'icons/icon-192.png',
        'icons/icon-512.png',
        'icons/icon-maskable-512.png',
      ],
      manifest: {
        name: 'SAP Foundry — Daily S/4HANA & BTP Mastery',
        short_name: 'SAP Foundry',
        description:
          'Offline-first 5-minute daily SAP S/4HANA PCE, Clean Core, Integration Suite, BTP, Service Cloud v2 & AI/Joule micro-learning PWA.',
        theme_color: '#0A0918',
        background_color: '#0A0918',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/sap-foundry/',
        scope: '/sap-foundry/',
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json,webmanifest}'],
        clientsClaim: true,
        skipWaiting: true,
        navigateFallback: '/sap-foundry/index.html',
      },
    }),
  ],
});
