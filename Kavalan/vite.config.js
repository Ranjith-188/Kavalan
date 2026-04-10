import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'icons.svg'],
      manifest: {
        name: 'KAVALAN',
        short_name: 'KAVALAN',
        description: 'Flood risk awareness and reporting dashboard',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#031428',
        background_color: '#031428',
        icons: [
          {
            src: '/favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        navigateFallback: '/index.html',
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,webp,json,txt,woff,woff2}'],
      },
      devOptions: {
        enabled: true,
      },
    }),
  ],
})
