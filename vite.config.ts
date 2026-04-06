import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'arise.png'],
      manifest: {
        name: 'Arise.ai',
        short_name: 'Arise.ai',
        description: 'Gamify your fitness. Rise from F-Rank to S-Rank legend.',
        theme_color: '#7c3aed',
        background_color: '#08080f',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          {
            src: 'arise.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'arise.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'arise.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ],
})
