import { useMemo, useState } from 'react'
import { useApp } from '../lib/store'
import { addDays, todayISO } from '../lib/format'
import { DAY_NAMES, kindOf } from '../lib/life'
import { HOLIDAYS, NOTE_COLORS } from '../lib/holidays'
import { TopBar } from '../components/ui'
import { Link } from '../lib/router'

const MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']
const pad = (n) => String(n).padStart(2, '0')
const iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`
// สีของแผนตามประเภท (วาดเป็นแถบต่อเนื่องในคอลัมน์เดือน)
const PLAN_COLOR = { holiday: 'yellow', travel: 'pink', event: 'green', work: 'blue', other: 'purple' }

// แพลนทั้งปี: 12 คอลัมน์เดือน × วันที่ 1–31 แบบปฏิทินที่ผู้ใช้วาดเอง (Plan Y2026)
export default function Year() {
  const { notes, plans, addNote, addNotes, updateNote, deleteNote } = useApp()
  const today = todayISO()
  const [year, setYear] = useState(Number(today.slice(0, 4)))
  const [sel, setSel] = useState(null) // วันที่ที่แตะ (ISO)
  const [busy, setBusy] = useState(false)

  // จัดกลุ่มโน้ตตามวัน
  const byDay = useMemo(() => {
    const m = {}
    for (const n of notes) (m[n.day] ||= []).push(n)
    return m
  }, [notes])
  // แผนที่ทับวันนั้น (เฉพาะแผนที่มีวันที่)
  const plansOn = (d) => plans.filter((p) => p.start_date && p.start_date <= d && (p.end_date || p.start_date) >= d)

  const yearNotes = notes.filter((n) => n.day.startsWith(`${year}-`))
  const holidayCount = new Set(yearNotes.filter((n) => n.holiday).map((n) => n.day)).size
  const preset = HOLIDAYS[year]
  const missing = preset ? preset.filter(([d]) => !(byDay[d] || []).some((n) => n.holiday)) : []

  async function fillHolidays() {
    setBusy(true)
    await addNotes(missing.map(([day, text]) => ({ day, text, color: 'pink', holiday: true })))
    setBusy(false)
  }

  const cell = (m, d) => {
    const dim = new Date(year, m + 1, 0).getDate()
    if (d > dim) return <td key={m} className="yr-none" />
    const day = iso(year, m, d)
    const wd = new Date(year, m, d).getDay()
    const ns = byDay[day] || []
    const hol = ns.some((n) => n.holiday)
    const note = ns.find((n) => !n.holiday) || ns[0]
    const ps = plansOn(day)
    const p = ps[0]
    // หัว/ท้ายของแถบแผน (ไว้ทำมุมโค้ง)
    const pStart = p && (p.start_date === day || d === 1)
    const pEnd = p && ((p.end_date || p.start_date) === day || d === dim)
    const cls = [
      'yr-cell',
      wd === 0 || wd === 6 ? 'we' : '',
      hol ? 'hol' : '',
      note && !note.holiday ? `hl-${note.color}` : '',
      day === today ? 'today' : '',
      p ? `pl pl-${PLAN_COLOR[p.kind] || 'purple'}` : '',
      pStart ? 'pl-s' : '',
      pEnd ? 'pl-e' : '',
    ].filter(Boolean).join(' ')
    const label = [note?.text, pStart ? p.title : ''].filter(Boolean)
    return (
      <td key={m} className={cls}>
        <button type="button" onClick={() => setSel(day)} aria-label={`${d} ${MONTHS[m]} ${label.join(' · ')}`}>
          <span className="yr-wd">{DAY_NAMES[wd]}</span>
          <span className="yr-txt">{label.join(' · ')}</span>
        </button>
      </td>
    )
  }

  return (
    <>
      <TopBar title={`Plan Y${year + 543}`} sub="แตะวันเพื่อจด/ไฮไลต์ · แผนในหน้า วันหยุด & แผน แสดงเป็นแถบสี" back />
      <div className="yr-tools">
        <div className="seg">
          <button className="chip" onClick={() => setYear(year - 1)} aria-label="ปีก่อน">‹</button>
          <b className="yr-year">{year + 543}</b>
          <button className="chip" onClick={() => setYear(year + 1)} aria-label="ปีถัดไป">›</button>
        </div>
        <span className="sub">วันหยุด {holidayCount} วัน</span>
        {missing.length > 0 && <button className="chip" disabled={busy} onClick={fillHolidays}>{busy ? 'กำลังเติม…' : `＋ เติมวันหยุด ${year + 543} (${missing.length})`}</button>}
        <div className="yr-legend">
          <span><i className="lg we" />เสาร์-อาทิตย์</span>
          <span><i className="lg hol" />วันหยุด</span>
          <span><i className="lg today" />วันนี้</span>
        </div>
      </div>
      <div className="card yr-card">
        <div className="yr-scroll">
          <table className="yr">
            <thead>
              <tr><th className="yr-d" />{MONTHS.map((mn, m) => <th key={m} className={year === Number(today.slice(0, 4)) && m === Number(today.slice(5, 7)) - 1 ? 'cur' : ''}>{mn}</th>)}</tr>
            </thead>
            <tbody>
              {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                <tr key={d}><th className="yr-d">{d}</th>{MONTHS.map((_, m) => cell(m, d))}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {sel && <DaySheet day={sel} notes={byDay[sel] || []} plans={plansOn(sel)} onClose={() => setSel(null)} api={{ addNote, addNotes, updateNote, deleteNote }} />}
    </>
  )
}

// แผ่นล่างเมื่อแตะวัน: ดู/เพิ่ม/ลบโน้ต + แผนที่ทับวันนั้น
function DaySheet({ day, notes, plans, onClose, api }) {
  const [text, setText] = useState('')
  const [color, setColor] = useState('yellow')
  const [holiday, setHoliday] = useState(false)
  const [until, setUntil] = useState('')
  const [err, setErr] = useState('')
  const d = new Date(day)
  const title = `${DAY_NAMES[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear() + 543}`

  async function save(e) {
    e.preventDefault()
    // ถ้าเลือก "ถึงวันที่" จะลงโน้ตทุกวันในช่วง (เป็นแถบสีต่อเนื่อง) ข้อความไว้ที่วันแรก
    const rows = []
    const end = until && until > day ? until : day
    for (let x = day, i = 0; x <= end && i < 62; x = addDays(x, 1), i++) rows.push({ day: x, text: i === 0 ? text.trim() : '', color, holiday })
    const r = rows.length > 1 ? await api.addNotes(rows) : await api.addNote(rows[0])
    if (r?.error) setErr(r.error)
    else onClose()
  }

  return (
    <div className="yr-back" onClick={onClose}>
      <div className="card yr-sheet" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="card-head"><h2 style={{ margin: 0 }}>{title}</h2><button className="chip" onClick={onClose}>ปิด</button></div>
        {plans.length > 0 && (
          <div className="list">
            {plans.map((p) => (
              <Link key={p.id} to={`/plan?id=${p.id}`} className="item item-link">
                <span className={`yr-dot pl-${PLAN_COLOR[p.kind] || 'purple'}`} />
                <div className="grow"><div className="ellipsis">{p.title}</div><div className="sub">{kindOf(p.kind).label} · เอกสาร/เช็กลิสต์ ›</div></div>
              </Link>
            ))}
          </div>
        )}
        {notes.length > 0 && (
          <div className="list">
            {notes.map((n) => (
              <div key={n.id} className="item">
                <span className={`yr-dot ${n.holiday ? 'hol' : `hl-${n.color}`}`} />
                <input className="input grow" maxLength={80} defaultValue={n.text} placeholder={n.holiday ? 'วันหยุด' : 'ไฮไลต์'} onBlur={(e) => e.target.value !== n.text && api.updateNote(n.id, { text: e.target.value.trim() })} />
                <button className="chip" onClick={() => api.updateNote(n.id, { holiday: !n.holiday })}>{n.holiday ? 'วันหยุด ✓' : 'วันหยุด'}</button>
                <button className="chip" onClick={() => api.deleteNote(n.id)} aria-label="ลบ">ลบ</button>
              </div>
            ))}
          </div>
        )}
        <form onSubmit={save} className="stack" style={{ gap: 10, marginTop: 8 }}>
          <input className="input" maxLength={80} placeholder="จดสั้น ๆ เช่น Osaka, ลาพักร้อน, วันเกิดแม่" value={text} onChange={(e) => setText(e.target.value)} />
          <div className="yr-colors">
            {NOTE_COLORS.map((c) => <button type="button" key={c.key} className={`yr-swatch hl-${c.key} ${color === c.key && !holiday ? 'on' : ''}`} onClick={() => { setColor(c.key); setHoliday(false) }} aria-label={c.label} />)}
            <button type="button" className={`chip ${holiday ? 'on' : ''}`} onClick={() => setHoliday(!holiday)}>วันหยุด</button>
          </div>
          <label className="field"><span>ถึงวันที่ (ถ้าหลายวัน)</span><input className="input" type="date" min={day} value={until} onChange={(e) => setUntil(e.target.value)} /></label>
          <div className="grid2">
            <button className="btn primary" disabled={!text.trim() && !holiday && !until}>บันทึก</button>
            <Link to={`/plans`} className="btn ghost">สร้างแผน ›</Link>
          </div>
          {err && <div className="err" role="alert">{err}</div>}
        </form>
      </div>
    </div>
  )
}
