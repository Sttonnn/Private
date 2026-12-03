import { useState } from 'react'
import { useApp } from '../lib/store'
import { commas, sanitizeDecimal, shortDate, todayISO } from '../lib/format'
import { KINDS, kindOf, planDays, planStatus } from '../lib/life'
import { CatIcon, Empty, TopBar } from '../components/ui'
import { Link, navigate } from '../lib/router'

// รายการแผน/วันหยุด: แบ่ง กำลังมา / ยังไม่กำหนดวัน / ผ่านไปแล้ว
export default function Plans() {
  const { plans, files, addPlan } = useApp()
  const today = todayISO()
  const [f, setF] = useState({ title: '', kind: 'holiday', start_date: '', end_date: '', place: '', budget: '' })
  const [err, setErr] = useState('')
  const [showPast, setShowPast] = useState(false)
  const withSt = plans.map((p) => ({ p, st: planStatus(p, today) }))
  const groups = [
    ['กำลังมา', withSt.filter((x) => x.st.state === 'now' || x.st.state === 'soon')],
    ['ยังไม่กำหนดวัน', withSt.filter((x) => x.st.state === 'nodate')],
  ]
  const past = withSt.filter((x) => x.st.state === 'past').reverse()

  async function create(e) {
    e.preventDefault()
    const r = await addPlan({ title: f.title.trim(), kind: f.kind, start_date: f.start_date || null, end_date: f.end_date || f.start_date || null, place: f.place.trim(), budget: Number(f.budget) || null })
    if (r.error) setErr(r.error)
    else navigate(`/plan?id=${r.id}`)
  }
  const row = ({ p, st }) => {
    const n = files.filter((x) => x.plan_id === p.id).length
    const checks = Array.isArray(p.checklist) ? p.checklist : []
    return (
      <Link to={`/plan?id=${p.id}`} className="item item-link" key={p.id}>
        <CatIcon value={kindOf(p.kind).icon} />
        <div className="grow">
          <div className="ellipsis">{p.title}</div>
          <div className="sub">{p.start_date ? `${shortDate(p.start_date)}${p.end_date && p.end_date !== p.start_date ? ` – ${shortDate(p.end_date)}` : ''} · ${planDays(p)} วัน` : kindOf(p.kind).label}{p.place ? ` · ${p.place}` : ''}</div>
          <div className="sub">{n ? `📎 ${n} ไฟล์` : ''}{n && checks.length ? ' · ' : ''}{checks.length ? `✓ ${checks.filter((c) => c.done).length}/${checks.length}` : ''}</div>
        </div>
        <span className={`tag ${st.state === 'now' ? 'paid' : ''}`}>{st.label}</span>
      </Link>
    )
  }

  return (
    <>
      <TopBar title="วันหยุด & แผน" sub="รวมเอกสาร ตั๋ว ใบจอง ลิงก์ เช็กลิสต์" back />
      <Link to="/year" className="chip" style={{ display: 'inline-flex', marginBottom: 10 }}>🗓 ดูแพลนทั้งปี ›</Link>
      <div className="split">
        <div className="stack">
          {plans.length === 0 && <div className="card"><Empty icon="🧳" text="ยังไม่มีแผน เพิ่มวันหยุดหรือทริปแรกได้เลย" /></div>}
          {groups.filter(([, l]) => l.length).map(([t, l]) => (
            <section className="card" key={t}><h2>{t}</h2><div className="list">{l.map(row)}</div></section>
          ))}
          {past.length > 0 && (
            <section className="card">
              <div className="card-head"><h2 style={{ margin: 0 }}>ผ่านไปแล้ว ({past.length})</h2><button className="chip" onClick={() => setShowPast(!showPast)}>{showPast ? 'ซ่อน' : 'แสดง'}</button></div>
              {showPast && <div className="list">{past.map(row)}</div>}
            </section>
          )}
        </div>
        <form className="card" onSubmit={create}>
          <h2>เพิ่มแผนใหม่</h2>
          <label className="field"><span>ชื่อแผน</span><input className="input" required maxLength={120} placeholder="เช่น เที่ยวญี่ปุ่น, สงกรานต์กลับบ้าน" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
          <div className="field"><span>ประเภท</span>
            <div className="area-grid">{KINDS.map((k) => <button type="button" key={k.key} className={`area-opt ${f.kind === k.key ? 'on' : ''}`} onClick={() => setF({ ...f, kind: k.key })}><CatIcon value={k.icon} size="sm" />{k.label}</button>)}</div>
          </div>
          <div className="grid2">
            <label className="field"><span>วันเริ่ม</span><input className="input" type="date" value={f.start_date} onChange={(e) => setF({ ...f, start_date: e.target.value })} /></label>
            <label className="field"><span>วันจบ</span><input className="input" type="date" min={f.start_date || undefined} value={f.end_date} onChange={(e) => setF({ ...f, end_date: e.target.value })} /></label>
          </div>
          <label className="field"><span>สถานที่</span><input className="input" maxLength={120} placeholder="เช่น โตเกียว" value={f.place} onChange={(e) => setF({ ...f, place: e.target.value })} /></label>
          <label className="field"><span>งบประมาณ (บาท, ไม่บังคับ)</span><input className="input num" inputMode="decimal" placeholder="0" value={commas(f.budget)} onChange={(e) => setF({ ...f, budget: sanitizeDecimal(e.target.value) })} /></label>
          <button className="btn primary block" style={{ marginTop: 12 }} disabled={!f.title.trim()}>สร้างแผน แล้วแนบเอกสาร ›</button>
        </form>
      </div>
      {err && <div className="err" role="alert">{err}</div>}
    </>
  )
}
