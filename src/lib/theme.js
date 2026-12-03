// ธีมของแอป "ชีวิตของฉัน" (แยกจากแอปเงิน): 'pastel' = Pastel การ์ดสีพาสเทล (เดิมคือ Sky Glass) (สว่าง, ค่าเริ่มต้น) / 'dark' = Night Glass
// CSS: :root = ค่าของธีมมืด, :root[data-theme="sky"] = ทับด้วยค่าธีมสว่าง · เก็บในเครื่องด้วย key 'life-theme'
const read = (k) => { try { return localStorage.getItem(k) } catch { return null } }
const write = (k, v) => { try { localStorage.setItem(k, v) } catch { /* โหมดส่วนตัว ใช้ได้เฉพาะรอบนี้ */ } }

export const getTheme = () => (read('life-theme') === 'dark' ? 'dark' : 'pastel')

export function setTheme(theme) {
  write('life-theme', theme)
  if (theme === 'dark') delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = 'pastel'
  const meta = document.querySelector('meta[name=theme-color]')
  if (meta) meta.content = theme === 'dark' ? '#0b1026' : '#fff7ed'
}
