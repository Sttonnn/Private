import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/app.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)

// เวอร์ชันใหม่ขึ้นเว็บแล้วให้เห็นทันที: เช็กอัปเดตทุกครั้งที่กลับมาเปิดแอป และโหลดหน้าใหม่ 1 ครั้งเมื่อ service worker ตัวใหม่เข้าคุม
// (เคยเจอปัญหา deploy แล้วแต่มือถือ/เบราว์เซอร์ยังแสดงเวอร์ชันเก่า)
if ('serviceWorker' in navigator) {
  let hadController = !!navigator.serviceWorker.controller
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController) window.location.reload()
    hadController = true
  })
  const check = () => navigator.serviceWorker.getRegistration().then((r) => r?.update()).catch(() => {})
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check() })
  setInterval(check, 30 * 60 * 1000)
}
