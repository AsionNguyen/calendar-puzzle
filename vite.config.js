
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/calendar-puzzle/',

  plugins: [
    react(),

    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['puzzle-icon.svg'],

      manifest: {
        id: '/calendar-puzzle/',
        name: 'Calendar Puzzle',
        short_name: 'Calendar Puzzle',
        description: 'The daily calendar grid challenge.',
        theme_color: '#172D35',
        background_color: '#F8F5EC',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/calendar-puzzle/',
        scope: '/calendar-puzzle/',

        icons: [
          {
            src: '/calendar-puzzle/puzzle-icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any'
          }
        ]
      },

      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,ico,png,woff2}'],
        navigateFallback: 'index.html'
      }
    })
  ]
})
