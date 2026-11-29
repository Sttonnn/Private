// ธีมของแอป: 'light' (Neo Pop, ค่าเริ่มต้น) หรือ 'dark' (Aurora) เก็บในเครื่องของผู้ใช้
// CSS: :root = ค่าของธีมมืด, :root[data-theme="light"] = ทับด้วยค่าธีม Neo Pop
// สีหลักของ Neo Pop (--pop) ผู้ใช้เลือกเองได้ — ทุกสีต้องอ่อนพอให้ตัวหนังสือดำบนพื้นสีนี้อ่านชัด
export const POP_COLORS = [
  { key: 'yellow', label: 'เหลือง', color: '#fde047' },
  { key: 'lime', label: 'มะนาว', color: '#bef264' },
  { key: 'mint', label: 'มิ้นต์', color: '#6ee7b7' },
  { key: 'sky', label: 'ฟ้า', color: '#7dd3fc' },
  { key: 'lilac', label: 'ม่วงอ่อน', color: '#c4b5fd' },
  { key: 'pink', label: 'ชมพู', color: '#f9a8d4' },
  { key: 'peach', label: 'ส้มพีช', color: '#fdba74' },
]

const read = (k) => { try { return localStorage.getItem(k) } catch { return null } }
const write = (k, v) => { try { localStorage.setItem(k, v) } catch { /* โหมดส่วนตัวบางเบราว์เซอร์เขียนไม่ได้ ใช้ได้เฉพาะรอบนี้ */ } }

export const getTheme = () => (read('theme') === 'dark' ? 'dark' : 'light')

export function setTheme(theme) {
  write('theme', theme)
  if (theme === 'dark') delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = 'light'
  const meta = document.querySelector('meta[name=theme-color]')
  if (meta) meta.content = theme === 'dark' ? '#0d0b1a' : '#fffcf2'
}

export const getPop = () => POP_COLORS.find((p) => p.key === read('pop'))?.key ?? 'yellow'

export function setPop(key) {
  const p = POP_COLORS.find((x) => x.key === key) ?? POP_COLORS[0]
  write('pop', p.key)
  document.documentElement.style.setProperty('--pop', p.color)
}
