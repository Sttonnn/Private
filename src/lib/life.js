// ฟังก์ชันคำนวณล้วน ๆ ของแอป "ชีวิตของฉัน"
import { todayISO } from './format'

// ด้านของชีวิตสำหรับเป้าหมาย (ใช้ไอคอนชุด Pop Blueprint จาก catIcons.js)
export const AREAS = [
  { key: 'health', label: 'สุขภาพ', icon: 'i:gym' },
  { key: 'money', label: 'การเงิน', icon: 'i:savings' },
  { key: 'career', label: 'งาน/อาชีพ', icon: 'i:freelance' },
  { key: 'learning', label: 'เรียนรู้', icon: 'i:education' },
  { key: 'family', label: 'ครอบครัว', icon: 'i:family' },
  { key: 'travel', label: 'ท่องเที่ยว', icon: 'i:travel' },
  { key: 'mind', label: 'ใจ/งานอดิเรก', icon: 'i:music' },
  { key: 'other', label: 'อื่น ๆ', icon: 'i:other' },
]
export const areaOf = (k) => AREAS.find((a) => a.key === k) ?? AREAS[AREAS.length - 1]

// ประเภทแผน
export const KINDS = [
  { key: 'holiday', label: 'วันหยุด', icon: 'i:travel' },
  { key: 'travel', label: 'ทริปเที่ยว', icon: 'i:flight' },
  { key: 'event', label: 'งาน/อีเวนต์', icon: 'i:party' },
  { key: 'work', label: 'งาน/ประชุม', icon: 'i:freelance' },
  { key: 'other', label: 'อื่น ๆ', icon: 'i:other' },
]
export const kindOf = (k) => KINDS.find((x) => x.key === k) ?? KINDS[KINDS.length - 1]

export const DAY_NAMES = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']

// ความคืบหน้าเป้าหมาย 0–1: ทำเสร็จ = 1, มีตัวเลขเป้า = current/target, มีขั้นตอนย่อย = สัดส่วนที่ติ๊ก
export function goalProgress(g) {
  if (g.done) return 1
  if (Number(g.target) > 0) return Math.min(1, Math.max(0, Number(g.current) / Number(g.target)))
  const steps = Array.isArray(g.steps) ? g.steps : []
  if (steps.length) return steps.filter((s) => s.done).length / steps.length
  return 0
}

// แจ้งเตือนของวันที่ระบุ (เรียงตามเวลา)
export const remindersOn = (reminders, iso = todayISO()) => {
  const dow = new Date(iso + 'T00:00:00').getDay()
  return reminders.filter((r) => r.active && (r.days ?? []).includes(dow)).sort((a, b) => a.time.localeCompare(b.time))
}
export const isDone = (logs, reminderId, iso = todayISO()) => logs.some((l) => l.reminder_id === reminderId && l.day === iso)

// สถานะแผน: กำลังเกิดขึ้น / อีกกี่วัน / ผ่านไปแล้ว
export function planStatus(p, today = todayISO()) {
  if (!p.start_date) return { state: 'nodate', label: 'ยังไม่กำหนดวัน' }
  const end = p.end_date || p.start_date
  if (today >= p.start_date && today <= end) return { state: 'now', label: 'กำลังเกิดขึ้น' }
  if (today > end) return { state: 'past', label: 'ผ่านไปแล้ว' }
  const days = Math.round((new Date(p.start_date) - new Date(today)) / 86400000)
  return { state: 'soon', days, label: days === 1 ? 'พรุ่งนี้' : `อีก ${days} วัน` }
}

// จำนวนวันของแผน (รวมวันแรกและวันสุดท้าย)
export const planDays = (p) => (p.start_date ? Math.round((new Date(p.end_date || p.start_date) - new Date(p.start_date)) / 86400000) + 1 : 0)

export const fmtSize = (n) => (!n ? '' : n < 1024 * 1024 ? `${Math.round(n / 1024)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`)
