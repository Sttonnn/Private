import { useState } from 'react'
import { useApp } from '../lib/store'
import { addDays, dayLabel, todayISO } from '../lib/format'
import { DAY_NAMES, consistencyGrid, isDone, rateOf, remindersOn, streakOf } from '../lib/life'
import { notifyOn } from '../lib/notify'
import { CatIcon, Empty, Icon, TopBar } from '../components/ui'
import { Link } from '../lib/router'

const PRESETS = [
  ['กินยา/วิตามิน', '08:00', 'i:health'], ['ดื่มน้ำ', '10:00', 'i:water'], ['ออกกำลังกาย', '18:00', 'i:gym'],
  ['อ่านหนังสือ', '21:00', 'i:book'], ['บันทึกรายจ่ายวันนี้', '21:30', 'i:bills'], ['นอนก่อน 5 ทุ่ม', '22:30', 'i:hotel'],
]
const ICONS = ['i:health', 'i:water', 'i:gym', 'i:book', 'i:bills', 'i:hotel', 'i:food', 'i:coffee', 'i:pet', 'i:family', 'i:merit', 'i:phone', 'i:education', 'i:other']

// แจ้งเตือนประจำวัน: ตั้งเวลา + วันในสัปดาห์, ติ๊กทำแล้วรายวัน, ดูสถิติ 7 วันย้อนหลัง
export default function Reminders() {
  const { reminders, logs, addReminder, updateReminder, deleteReminder, toggleDone } = useApp()
  const today = todayISO()
  const [f, setF] = useState({ title: '', time: '08:00', days: [0, 1, 2, 3, 4, 5, 6], icon: 'i:other', note: '' })
  const [err, setErr] = useState('')
  const [open, setOpen] = useState(null) // id ที่กางตารางความสม่ำเสมอ
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))

  async function create(e) {
    e.preventDefault()
    const e2 = await addReminder({ title: f.title.trim(), time: f.time, days: f.days, icon: f.icon, note: f.note.trim() })
    setErr(e2)
    if (!e2) setF({ ...f, title: '', note: '' })
  }
  const toggleDay = (d) => setF({ ...f, days: f.days.includes(d) ? f.days.filter((x) => x !== d) : [...f.days, d].sort() })

  return (
    <>
      <TopBar title="แจ้งเตือนประจำวัน" sub={`วันนี้ ${remindersOn(reminders, today).length} รายการ`} back />
      {!notifyOn() && <div className="note" style={{ marginBottom: 10 }}>อยากให้เครื่องเด้งเตือนตามเวลา? เปิดสวิตช์ "แจ้งเตือนบนเครื่อง" ที่ <Link to="/settings" className="link">ตั้งค่า</Link></div>}
      <div className="split">
        <section className="card">
          <div className="card-head"><h2>ทั้งหมด {reminders.length} รายการ</h2><span className="sub">ทำได้ 7 วันล่าสุด</span></div>
          {reminders.length === 0 && <Empty icon="⏰" text="ยังไม่มีแจ้งเตือน เลือกจากตัวอย่างด้านขวาได้เลย" />}
          <div className="list">
            {reminders.map((r) => {
              const done = isDone(logs, r.id, today), todayOn = r.days.includes(new Date().getDay())
              return (
                <div className={`item ${r.active ? '' : 'off'}`} key={r.id}>
                  <input type="checkbox" checked={done} disabled={!todayOn || !r.active} onChange={() => toggleDone(r, today, !done)} aria-label={`ทำแล้ววันนี้ ${r.title}`} />
                  <CatIcon value={r.icon} name={r.title} />
                  <div className="grow" role="button" tabIndex={0} onClick={() => setOpen(open === r.id ? null : r.id)} style={{ cursor: 'pointer' }}>
                    <div><b className="num">{r.time}</b> {r.title} {(() => { const s = streakOf(r, logs, today); return s.cur > 0 && <span className="streak" title={`ดีที่สุด ${s.best} ครั้ง`}>🔥 {s.cur}</span> })()}</div>
                    <div className="sub">{r.days.length === 7 ? 'ทุกวัน' : r.days.map((d) => DAY_NAMES[d]).join(' ')} · 30 วัน ทำได้ {Math.round(rateOf(r, logs, 30, today) * 100)}% · ดีที่สุด {streakOf(r, logs, today).best} ครั้ง</div>
                    <div className="week-dots">{week.map((d) => <i key={d} title={dayLabel(d)} className={isDone(logs, r.id, d) ? 'on' : r.days.includes(new Date(d + 'T00:00:00').getDay()) ? '' : 'skip'} />)}</div>
                    {open === r.id && <Consistency r={r} logs={logs} today={today} />}
                  </div>
                  <label className="switch"><input type="checkbox" checked={r.active} onChange={async () => setErr(await updateReminder(r.id, { active: !r.active }))} aria-label="เปิด/ปิด" /><span /></label>
                  <button className="icon-btn sm" aria-label="ลบ" onClick={async () => window.confirm(`ลบ "${r.title}"?`) && setErr(await deleteReminder(r.id))}><Icon.trash /></button>
                </div>
              )
            })}
          </div>
        </section>
        <form className="card" onSubmit={create}>
          <h2>เพิ่มแจ้งเตือน</h2>
          <div className="chips" style={{ flexWrap: 'wrap' }}>
            {PRESETS.map(([t, time, icon]) => <button type="button" key={t} className="chip" onClick={() => setF({ ...f, title: t, time, icon })}>{t}</button>)}
          </div>
          <label className="field"><span>ชื่อ</span><input className="input" required maxLength={120} placeholder="เช่น กินยา" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
          <label className="field"><span>เวลา</span><input className="input" type="time" required value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></label>
          <div className="field"><span>วัน</span>
            <div className="day-pick">{DAY_NAMES.map((n, d) => <button type="button" key={d} className={f.days.includes(d) ? 'on' : ''} onClick={() => toggleDay(d)}>{n}</button>)}</div>
          </div>
          <div className="field"><span>ไอคอน</span>
            <div className="icon-row">{ICONS.map((k) => <button type="button" key={k} className={f.icon === k ? 'on' : ''} onClick={() => setF({ ...f, icon: k })} aria-label={k}><CatIcon value={k} size="sm" /></button>)}</div>
          </div>
          <label className="field"><span>โน้ต (ไม่บังคับ)</span><input className="input" maxLength={500} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
          <button className="btn primary block" style={{ marginTop: 12 }} disabled={!f.title.trim() || !f.days.length}>เพิ่ม</button>
        </form>
      </div>
      {err && <div className="err" role="alert">{err}</div>}
    </>
  )
}

// ตารางความสม่ำเสมอ 17 สัปดาห์ (แถว = จ–อา, คอลัมน์ = สัปดาห์) แบบปฏิทินสีของ GitHub
function Consistency({ r, logs, today }) {
  const grid = consistencyGrid(r, logs, 17, today)
  return (
    <div className="cons" onClick={(e) => e.stopPropagation()}>
      <div className="cons-grid" role="img" aria-label={`ความสม่ำเสมอ 17 สัปดาห์ ${r.title}`}>
        <div className="cons-lab">{['จ', '', 'พ', '', 'ศ', '', 'อา'].map((t, i) => <span key={i}>{t}</span>)}</div>
        {grid.map((w, i) => <div key={i} className="cons-col">{w.map((c) => <i key={c.d} className={c.st} title={dayLabel(c.d)} />)}</div>)}
      </div>
      <div className="cons-leg"><i className="on" />ทำแล้ว <i className="miss" />พลาด <i className="skip" />ไม่ได้ตั้ง</div>
    </div>
  )
}
