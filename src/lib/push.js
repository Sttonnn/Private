// แจ้งเตือนตอนปิดแอป (Web Push): สมัครรับบนอุปกรณ์นี้ แล้วเก็บ subscription ไว้ในตาราง life_push_subs
// เซิร์ฟเวอร์ (Edge Function life-push ที่ pg_cron เรียกทุก 5 นาที) จะส่งแจ้งเตือนตามเวลาให้
// iPhone/iPad: ต้อง "เพิ่มไปยังหน้าจอโฮม" แล้วเปิดจากไอคอนก่อน (iOS 16.4 ขึ้นไป) ถึงจะสมัครได้
export const VAPID_PUBLIC_KEY = 'BLYWir8esZyI3fhVNE8ue8CnsYNAIgvn6eUd9iA5FkKOxVOlOkoXTQY5yofOcdtdVP95HM7byEDRL724Whcik2A'

export const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
export const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
export const isStandalone = () => window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true

// เปิดใช้บนอุปกรณ์นี้ (true = ใช้ push แทนการตั้งเวลาในแอป)
export const pushOnHere = () => { try { return localStorage.getItem('life-push') === '1' } catch { return false } }

const b64ToBytes = (s) => {
  const pad = '='.repeat((4 - (s.length % 4)) % 4)
  const raw = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(raw, (c) => c.charCodeAt(0))
}

// สมัครรับ: ขออนุญาต → subscribe → ส่งให้ store บันทึก คืนข้อความ error ('' = สำเร็จ)
export async function enablePush(savePushSub) {
  if (!pushSupported()) return isIOS() && !isStandalone() ? 'บน iPhone ต้องกด แชร์ → "เพิ่มไปยังหน้าจอโฮม" แล้วเปิดแอปจากไอคอนก่อน' : 'เบราว์เซอร์นี้ไม่รองรับการแจ้งเตือนตอนปิดแอป'
  const perm = await Notification.requestPermission()
  if (perm !== 'granted') return 'ยังไม่ได้อนุญาตการแจ้งเตือน (เปิดได้ในตั้งค่าของเบราว์เซอร์/เครื่อง)'
  const reg = await navigator.serviceWorker.ready
  let sub = await reg.pushManager.getSubscription()
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(VAPID_PUBLIC_KEY) })
  const j = sub.toJSON()
  const err = await savePushSub({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth })
  if (!err) { try { localStorage.setItem('life-push', '1') } catch { /* ข้าม */ } }
  return err
}

export async function disablePush(deletePushSub) {
  try { localStorage.removeItem('life-push') } catch { /* ข้าม */ }
  const reg = await navigator.serviceWorker?.getRegistration()
  const sub = await reg?.pushManager.getSubscription()
  if (!sub) return ''
  const endpoint = sub.endpoint
  await sub.unsubscribe()
  return deletePushSub(endpoint)
}
