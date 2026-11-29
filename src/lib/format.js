export const THB = (n, opts = {}) => {
  const v = Number(n) || 0
  const s = Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: opts.decimals ?? 0 })
  return (v < 0 ? '-' : opts.sign && v > 0 ? '+' : '') + '฿' + s
}
export const num = (n) => (Number(n) || 0).toLocaleString('en-US', { maximumFractionDigits: 0 })
// ใช้กับ onChange ของช่องกรอกจำนวนเงิน: ตัดตัวอักษรที่ไม่ใช่ตัวเลข และกันไม่ให้มีจุดทศนิยมซ้ำ (เช่น "12.3.4")
// ใส่ลูกน้ำคั่นหลักพันตามหลักบัญชี สำหรับแสดงในช่องกรอก (คงจุดทศนิยมที่ผู้ใช้กำลังพิมพ์ไว้ เช่น "1234." → "1,234.")
// ช่องที่ใช้ต้อง onChange ผ่าน sanitizeDecimal ซึ่งตัดลูกน้ำทิ้งก่อนเก็บค่าอยู่แล้ว
export const commas = (v) => {
  if (v === null || v === undefined || v === '') return ''
  const [i, d] = String(v).split('.')
  const int = i.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return d === undefined ? int : `${int}.${d}`
}
export const sanitizeDecimal = (s) => s.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1')

// ช่องจำนวนเงินแบบเครื่องคิดเลข (หน้าเพิ่มรายการ): รับตัวเลข จุด และเครื่องหมาย + − × ÷
// แปลง * / - x จากคีย์บอร์ดเป็นสัญลักษณ์ไทยที่แสดงผล, ห้ามขึ้นต้นด้วยเครื่องหมาย, เครื่องหมายติดกันเหลือตัวหลังสุด, จุดทศนิยมได้ตัวเดียวต่อตัวเลข
const OPS = '+−×÷'
export const sanitizeExpr = (raw) => {
  let out = ''
  for (let ch of raw.replace(/,/g, '')) {
    if (ch === '*' || ch === 'x' || ch === 'X') ch = '×'
    else if (ch === '/') ch = '÷'
    else if (ch === '-' || ch === '–') ch = '−'
    if (OPS.includes(ch)) {
      if (!out) continue
      if (OPS.includes(out.at(-1))) out = out.slice(0, -1)
      out += ch
    } else if (ch === '.') {
      const cur = out.split(/[+−×÷]/).at(-1)
      if (!cur.includes('.')) out += (cur ? '' : '0') + '.'
    } else if (/[0-9]/.test(ch)) out += ch
  }
  return out.slice(0, 40)
}
export const hasOperator = (e) => /[+−×÷]/.test(e)
// คำนวณนิพจน์จาก sanitizeExpr (คูณ/หารก่อนบวก/ลบ, ไม่ใช้ eval) — เครื่องหมายค้างท้ายจะถูกข้าม, หารด้วย 0 คืน null
export const evalExpr = (e) => {
  const toks = e.match(/[0-9.]+|[+−×÷]/g)
  if (!toks) return null
  if (OPS.includes(toks.at(-1))) toks.pop()
  const terms = [Number(toks[0])]
  for (let i = 1; i < toks.length; i += 2) {
    const op = toks[i], n = Number(toks[i + 1])
    if (op === '×') terms[terms.length - 1] *= n
    else if (op === '÷') { if (n === 0) return null; terms[terms.length - 1] /= n }
    else terms.push(op === '−' ? -n : n)
  }
  const v = terms.reduce((a, b) => a + b, 0)
  return Number.isFinite(v) ? Math.round(v * 100) / 100 : null
}

const MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']
const MONTHS_FULL = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม']

// 'YYYY-MM-DD' -> '19 ก.ย.'
export const shortDate = (iso) => {
  const [, m, d] = iso.split('-').map(Number)
  return `${d} ${MONTHS[m - 1]}`
}
// 'YYYY-MM' -> 'ก.ย.' / 'กันยายน 2569' (พ.ศ.)
export const monthShort = (ym) => MONTHS[Number(ym.split('-')[1]) - 1]
// 'YYYY-MM' -> 'ก.ย. 69' (ย่อแบบในตาราง)
export const monthShortY = (ym) => `${monthShort(ym)} ${String(Number(ym.slice(0, 4)) + 543).slice(2)}`
export const monthLong = (ym) => {
  const [y, m] = ym.split('-').map(Number)
  return `${MONTHS_FULL[m - 1]} ${y + 543}`
}
export const dayLabel = (iso) => {
  const t = todayISO()
  if (iso === t) return 'วันนี้'
  if (iso === addDays(t, -1)) return 'เมื่อวาน'
  return shortDate(iso)
}

const pad = (n) => String(n).padStart(2, '0')
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const todayISO = () => toISO(new Date())
export const addDays = (iso, n) => {
  const [y, m, d] = iso.split('-').map(Number)
  return toISO(new Date(y, m - 1, d + n))
}
export const ymOf = (iso) => iso.slice(0, 7)
export const addMonths = (ym, n) => {
  const [y, m] = ym.split('-').map(Number)
  const d = new Date(y, m - 1 + n, 1)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}
export const daysInMonth = (ym) => {
  const [y, m] = ym.split('-').map(Number)
  return new Date(y, m, 0).getDate()
}
// เพิ่ม n เดือนให้วันที่แบบเต็ม 'YYYY-MM-DD' (ถ้าเดือนปลายทางมีวันน้อยกว่า จะเลื่อนมาที่วันสุดท้ายของเดือนนั้น)
export const addMonthsToDate = (iso, n) => {
  const [y, m, d] = iso.split('-').map(Number)
  const dim = new Date(y, m - 1 + n + 1, 0).getDate()
  return toISO(new Date(y, m - 1 + n, Math.min(d, dim)))
}
