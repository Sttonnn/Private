import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // อัปเดตทันทีเมื่อ deploy ใหม่: service worker ตัวใหม่เข้าคุมหน้าเลย + ลบแคชรุ่นเก่า
      workbox: { skipWaiting: true, clientsClaim: true, cleanupOutdatedCaches: true, importScripts: ['push-sw.js'] },
      includeAssets: ['icon.svg', 'apple-touch-icon.png', 'push-sw.js'],
      manifest: {
        name: 'ชีวิตของฉัน',
        short_name: 'ชีวิตของฉัน',
        description: 'เป้าหมายประจำปี แจ้งเตือนประจำวัน และรวมเอกสารแผนเที่ยว',
        lang: 'th',
        theme_color: '#6366f1',
        background_color: '#E0E7FF',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      }
    })
  ]
})
