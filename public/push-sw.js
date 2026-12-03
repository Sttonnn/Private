// รับแจ้งเตือนจากเซิร์ฟเวอร์ (Web Push) ตอนแอปปิดอยู่ — service worker หลักของ vite-plugin-pwa โหลดไฟล์นี้ผ่าน importScripts
self.addEventListener('push', (event) => {
  let d = {}
  try { d = event.data ? event.data.json() : {} } catch { d = { title: 'ชีวิตของฉัน', body: event.data?.text() || '' } }
  event.waitUntil(self.registration.showNotification(d.title || 'ชีวิตของฉัน', {
    body: d.body || '', tag: d.tag, icon: '/icon-192.png', badge: '/icon-192.png', data: { url: d.url || '/' },
  }))
})
// แตะแจ้งเตือน → เปิดแอปหน้าที่เกี่ยวข้อง (ถ้าเปิดค้างอยู่แล้วใช้หน้าต่างเดิม)
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = event.notification.data?.url || '/'
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    for (const c of all) { if ('focus' in c) { await c.focus(); if ('navigate' in c) c.navigate(url); return } }
    await self.clients.openWindow(url)
  })())
})
