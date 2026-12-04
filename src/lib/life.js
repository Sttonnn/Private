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
  // มีค่าต้นปี (เช่น เงินออมเริ่มที่ 600,000) → คิดความคืบหน้าของปีนี้ = (ปัจจุบัน − ต้นปี) / (เป้า − ต้นปี)
  const s = Number(g.start_value) || 0, t = Number(g.target)
  if (t > 0 && s > 0 && t > s) return Math.min(1, Math.max(0, (Number(g.current) - s) / (t - s)))
  if (t > 0) return Math.min(1, Math.max(0, Number(g.current) / t))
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

// ===== 1) Streak / ความสม่ำเสมอของแจ้งเตือน =====
const dowOf = (iso) => new Date(iso + 'T00:00:00').getDay()
const shift = (iso, n) => { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const created = (r) => (r.created_at || '2000-01-01').slice(0, 10)

// นับวันต่อเนื่อง: นับย้อนเฉพาะวันที่ตั้งให้เตือน, วันนี้ที่ยังไม่ได้ทำไม่ตัด streak (ยังมีเวลาทำ)
export function streakOf(r, logs, today = todayISO()) {
  const done = new Set(logs.filter((l) => l.reminder_id === r.id).map((l) => l.day))
  const start = created(r)
  let cur = 0, best = 0, run = 0, counting = true
  for (let d = today, i = 0; d >= start && i < 400; d = shift(d, -1), i++) {
    if (!(r.days ?? []).includes(dowOf(d))) continue
    if (done.has(d)) { run++; if (counting) cur = run }
    else if (d === today) continue
    else { counting = false; best = Math.max(best, run); run = 0 }
  }
  return { cur, best: Math.max(best, run, cur) }
}
// สัดส่วนที่ทำได้ใน n วันล่าสุด (นับเฉพาะวันที่ตั้งเตือน และหลังวันที่สร้าง)
export function rateOf(r, logs, n = 30, today = todayISO()) {
  const done = new Set(logs.filter((l) => l.reminder_id === r.id).map((l) => l.day))
  let due = 0, ok = 0
  for (let i = 0; i < n; i++) {
    const d = shift(today, -i)
    if (d < created(r)) break
    if (!(r.days ?? []).includes(dowOf(d)) || (d === today && !done.has(d))) continue
    due++; if (done.has(d)) ok++
  }
  return due ? ok / due : 0
}
// ตารางความสม่ำเสมอ: คอลัมน์ = สัปดาห์ (จันทร์–อาทิตย์), ค่า 'on' | 'miss' | 'skip' | 'future' | 'before'
export function consistencyGrid(r, logs, weeks = 17, today = todayISO()) {
  const done = new Set(logs.filter((l) => l.reminder_id === r.id).map((l) => l.day))
  const mondayOff = (dowOf(today) + 6) % 7
  const first = shift(today, -mondayOff - (weeks - 1) * 7)
  return Array.from({ length: weeks }, (_, w) => Array.from({ length: 7 }, (_, k) => {
    const d = shift(first, w * 7 + k)
    const st = d > today ? 'future' : done.has(d) ? 'on' : d < created(r) ? 'before' : !(r.days ?? []).includes(dowOf(d)) ? 'skip' : d === today ? 'future' : 'miss'
    return { d, st }
  }))
}

// ===== 2) แผนรายเดือน/ไตรมาสของเป้าหมายตัวเลข =====
export const MONTHS_TH = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']
// เดือนสุดท้ายของแผน: เดือนของ due_date (ถ้าอยู่ในปีเดียวกัน) ไม่งั้น ธ.ค.
const endMonth = (g) => (g.due_date && Number(g.due_date.slice(0, 4)) === g.year ? Number(g.due_date.slice(5, 7)) : 12)
// ค่าที่ควรถึง ณ สิ้นเดือน m (1–12) แบบเส้นตรงจากค่าเริ่มต้นต้นปีถึงเป้า
export function planAt(g, m) {
  const s = Number(g.start_value) || 0, t = Number(g.target) || 0, e = endMonth(g)
  return s + (t - s) * Math.min(1, m / e)
}
// สถานะเทียบแผน ณ วันนี้ (คิดตามสัดส่วนวันของเดือนปัจจุบันด้วย)
export function goalPace(g, current, today = todayISO()) {
  if (!(Number(g.target) > 0) || g.done) return null
  const y = Number(today.slice(0, 4))
  if (y < g.year) return null
  const m = y > g.year ? 12 : Number(today.slice(5, 7)) - 1 + Number(today.slice(8, 10)) / 31
  const s = Number(g.start_value) || 0, t = Number(g.target), e = endMonth(g)
  const expect = s + (t - s) * Math.min(1, m / e)
  const diff = current - expect
  const left = Math.max(0, e - Math.floor(m))
  const perMonth = left > 0 ? Math.max(0, (t - current) / left) : Math.max(0, t - current)
  const tol = Math.abs(t - s) * 0.03
  return { expect, diff, perMonth, state: diff >= -tol ? 'ok' : 'behind' }
}
// เป้าหมายแบบขั้นตอน: ขั้นตอนที่กำหนดเดือนไว้แล้วเลยเดือนแต่ยังไม่ติ๊ก
export const overdueSteps = (g, today = todayISO()) => (Array.isArray(g.steps) ? g.steps : []).filter((s) => !s.done && s.month && s.month < today.slice(0, 7))

// ===== 3) ยอดจากแอปเงินของฉัน =====
export const GOAL_LINKS = [
  { key: 'money_saving', label: 'ยอดเงินออมรวม (จากเงินของฉัน)', unit: 'บาท' },
  { key: 'money_pf', label: 'กองทุนสำรองเลี้ยงชีพ (จากเงินของฉัน)', unit: 'บาท' },
]
const SAVE_KINDS = ['bank', 'saving', 'investment', 'cash', 'gold', 'lent']
const pick = (link, a) => (link === 'money_pf' ? a.kind === 'provident' : SAVE_KINDS.includes(a.kind) && a.include_in_total !== false)
// ค่าปัจจุบัน
export function moneyNow(link, money) {
  const accs = money.accounts.filter((a) => pick(link, a))
  if (accs.length) return accs.reduce((n, a) => n + Number(a.balance || 0), 0)
  const last = money.snaps[money.snaps.length - 1]
  if (!last) return 0
  return Number(link === 'money_pf' ? last.provident_fund : last.assets) || 0
}
// ค่ารายเดือน 'YYYY-MM' → ยอด (จาก account_balances ก่อน ไม่มีค่อยใช้ net_worth_snapshots)
export function moneyByMonth(link, money) {
  const ids = new Set(money.accounts.filter((a) => pick(link, a)).map((a) => a.id))
  const out = {}
  for (const b of money.balances) if (ids.has(b.account_id)) out[b.month] = (out[b.month] || 0) + Number(b.amount || 0)
  for (const s of money.snaps) if (out[s.month] == null) { const v = Number(link === 'money_pf' ? s.provident_fund : s.assets); if (v) out[s.month] = v }
  return out
}
// ค่าปัจจุบันของเป้าหมาย (ผูกแอปเงิน = ดึงยอดจริง, ไม่ผูก = current ที่กรอกเอง)
export const goalCurrent = (g, money) => (g.link ? moneyNow(g.link, money) : Number(g.current) || 0)
// ค่ารายเดือนของเป้าหมาย 'YYYY-MM' → ค่า
export function goalHistory(g, checkins, money) {
  if (g.link) return moneyByMonth(g.link, money)
  const out = {}
  for (const c of checkins) if (c.goal_id === g.id) out[c.month] = Number(c.value)
  return out
}

// ===== 5) วันสำคัญที่วนทุกปี =====
export const ANNIV_KINDS = [
  { key: 'birthday', label: 'วันเกิด', emoji: '🎂' },
  { key: 'anniversary', label: 'วันครบรอบ', emoji: '💞' },
  { key: 'renewal', label: 'ต่ออายุ/ต่อภาษี', emoji: '📄' },
  { key: 'other', label: 'อื่น ๆ', emoji: '⭐' },
]
export const annivKind = (k) => ANNIV_KINDS.find((x) => x.key === k) ?? ANNIV_KINDS[3]
// ครั้งถัดไป (วันนี้นับด้วย) + อีกกี่วัน + ครบกี่ปี — 29 ก.พ. ปีที่ไม่มี ใช้ 28 ก.พ.
export function nextOccur(a, today = todayISO()) {
  const [, mm, dd] = a.date.split('-').map(Number)
  const mk = (y) => { const last = new Date(y, mm, 0).getDate(); return `${y}-${String(mm).padStart(2, '0')}-${String(Math.min(dd, last)).padStart(2, '0')}` }
  let y = Number(today.slice(0, 4)), d = mk(y)
  if (d < today) { y++; d = mk(y) }
  const days = Math.round((new Date(d + 'T00:00:00') - new Date(today + 'T00:00:00')) / 86400000)
  return { date: d, days, years: y - Number(a.date.slice(0, 4)) }
}

// ===== 6) วันลา =====
export const LEAVE_KINDS = [
  { key: 'vacation', label: 'ลาพักร้อน', short: 'พักร้อน' },
  { key: 'sick', label: 'ลาป่วย', short: 'ป่วย' },
  { key: 'personal', label: 'ลากิจ', short: 'กิจ' },
]
export const leaveKind = (k) => LEAVE_KINDS.find((x) => x.key === k)
// ใช้ไปกี่วันในปี (ครึ่งวัน = 0.5)
export function leaveUsed(notes, year) {
  const out = { vacation: 0, sick: 0, personal: 0 }
  for (const n of notes) if (n.leave && n.day.startsWith(`${year}-`)) out[n.leave] += n.half ? 0.5 : 1
  return out
}

// ===== สัตว์เลี้ยง =====
export const PET_KINDS = [
  { key: 'dog', label: 'สุนัข', emoji: '🐶' }, { key: 'cat', label: 'แมว', emoji: '🐱' }, { key: 'rabbit', label: 'กระต่าย', emoji: '🐰' },
  { key: 'bird', label: 'นก', emoji: '🐦' }, { key: 'fish', label: 'ปลา', emoji: '🐟' }, { key: 'hamster', label: 'แฮมสเตอร์', emoji: '🐹' },
  { key: 'other', label: 'อื่น ๆ', emoji: '🐾' },
]
export const petKind = (k) => PET_KINDS.find((x) => x.key === k) ?? PET_KINDS[PET_KINDS.length - 1]
export const PET_LOG_KINDS = [
  { key: 'vaccine', label: 'วัคซีน', emoji: '💉', next: 12 }, { key: 'vet', label: 'หาหมอ/รักษา', emoji: '🩺', next: 0 },
  { key: 'med', label: 'ยา/ถ่ายพยาธิ/หยดเห็บ', emoji: '💊', next: 3 }, { key: 'groom', label: 'อาบน้ำ/ตัดขน', emoji: '🛁', next: 1 },
  { key: 'weight', label: 'ชั่งน้ำหนัก', emoji: '⚖️', next: 0 }, { key: 'food', label: 'อาหาร/ของใช้', emoji: '🍖', next: 0 },
  { key: 'other', label: 'อื่น ๆ', emoji: '📝', next: 0 },
]
export const petLogKind = (k) => PET_LOG_KINDS.find((x) => x.key === k) ?? PET_LOG_KINDS[PET_LOG_KINDS.length - 1]
// อายุ: "2 ปี 3 เดือน" / "5 เดือน"
export function petAge(birth, today = todayISO()) {
  if (!birth) return ''
  let m = (Number(today.slice(0, 4)) - Number(birth.slice(0, 4))) * 12 + Number(today.slice(5, 7)) - Number(birth.slice(5, 7))
  if (Number(today.slice(8, 10)) < Number(birth.slice(8, 10))) m--
  if (m < 0) return ''
  const y = Math.floor(m / 12), mm = m % 12
  return y ? `${y} ปี${mm ? ` ${mm} เดือน` : ''}` : `${mm} เดือน`
}
// นัดที่ยังไม่ผ่าน (รวมที่เลยกำหนดแล้วแต่ยังไม่มีบันทึกใหม่ประเภทเดียวกันหลังจากนั้น) เรียงตามวัน
export function petDues(logs, today = todayISO()) {
  const out = []
  for (const l of logs) {
    if (!l.next_due) continue
    // ถ้ามีบันทึกประเภท+ชื่อเดียวกันที่ทำหลังจากนี้แล้ว ถือว่านัดนี้ทำไปแล้ว
    const done = logs.some((x) => x.pet_id === l.pet_id && x.kind === l.kind && (x.title || '') === (l.title || '') && x.day > l.day)
    if (done) continue
    const days = Math.round((new Date(l.next_due + 'T00:00:00') - new Date(today + 'T00:00:00')) / 86400000)
    out.push({ log: l, days })
  }
  return out.sort((a, b) => a.days - b.days)
}
// เพิ่มเดือนให้วันที่ ISO
export function addMonthsISO(iso, n) {
  const d = new Date(iso + 'T00:00:00'); const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n)
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()))
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
