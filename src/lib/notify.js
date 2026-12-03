// แจ้งเตือนบนเครื่องสำหรับ "แจ้งเตือนประจำวัน"
// ข้อจำกัด: เว็บแอปแจ้งเตือนได้เฉพาะตอนแอปเปิดอยู่ (หรือค้างอยู่เบื้องหลังไม่นาน) — ยังไม่ใช่ push จากเซิร์ฟเวอร์ตอนปิดแอป
import { todayISO } from './format'
import { remindersOn, isDone } from './life'
import { pushOnHere } from './push'

export const notifyOn = () => {
  try { return localStorage.getItem('notify') === '1' && 'Notification' in window && Notification.permission === 'granted' } catch { return false }
}

async function show(title, body, tag) {
  try {
    const reg = await navigator.serviceWorker?.getRegistration()
    const opts = { body, icon: '/icon-192.png', badge: '/icon-192.png', tag }
    if (reg) reg.showNotification(title, opts)
    else new Notification(title, opts)
  } catch { /* ไม่รองรับ ข้ามไป */ }
}

// ตั้งเวลาแจ้งเตือนของวันนี้ที่ยังไม่ถึงเวลาและยังไม่ได้ทำ คืนฟังก์ชันยกเลิก
// + ตอนเปิดแอปครั้งแรกของวัน สรุปรายการที่เลยเวลาแล้วแต่ยังไม่ได้ทำ 1 ครั้ง
export function schedule(reminders, logs) {
  // เครื่องนี้รับ push จากเซิร์ฟเวอร์แล้ว ไม่ต้องตั้งเวลาในแอปซ้ำ (กันเด้งเบิ้ล)
  if (!notifyOn() || pushOnHere()) return () => {}
  const today = todayISO(), now = new Date(), timers = []
  const list = remindersOn(reminders, today).filter((r) => !isDone(logs, r.id, today))
  const at = (r) => { const [h, m] = r.time.split(':').map(Number); const d = new Date(); d.setHours(h, m, 0, 0); return d }
  const missed = list.filter((r) => at(r) <= now)
  try {
    if (missed.length && localStorage.getItem('notified') !== today) {
      localStorage.setItem('notified', today)
      show(`ยังไม่ได้ทำ ${missed.length} รายการวันนี้`, missed.slice(0, 5).map((r) => `${r.time} ${r.title}`).join('\n'), 'missed-' + today)
    }
  } catch { /* localStorage ใช้ไม่ได้ */ }
  for (const r of list) {
    const ms = at(r) - now
    if (ms > 0 && ms < 24 * 3600 * 1000) timers.push(setTimeout(() => show(`⏰ ${r.title}`, r.note || `ถึงเวลา ${r.time} แล้ว`, `r-${r.id}-${today}`), ms))
  }
  return () => timers.forEach(clearTimeout)
}
