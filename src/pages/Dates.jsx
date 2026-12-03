import { useState } from 'react'
import { useApp } from '../lib/store'
import { dayLabel, todayISO } from '../lib/format'
import { ANNIV_KINDS, annivKind, nextOccur } from '../lib/life'
import { Empty, Icon, TopBar } from '../components/ui'

const PRESETS = [
  ['วันเกิดแม่', 'birthday'], ['วันเกิดพ่อ', 'birthday'], ['วันเกิดแฟน', 'birthday'], ['วันครบรอบ', 'anniversary'],
  ['ต่อภาษีรถ', 'renewal'], ['ต่อประกันรถ', 'renewal'], ['ต่อพาสปอร์ต', 'renewal'], ['ตรวจสุขภาพประจำปี', 'other'],
]
const blank = { title: '', kind: 'birthday', date: '', remind_days: '7', note: '' }

// วันสำคัญที่วนทุกปี: วันเกิด ครบรอบ ต่อภาษี/ประกัน/พาสปอร์ต — เรียงตามวันที่ใกล้ถึง และแจ้งเตือนล่วงหน้า
export default function Dates() {
  const { annivs, addAnniv, updateAnniv, deleteAnniv } = useApp()
  const today = todayISO()
  const [f, setF] = useState(blank)
  const [err, setErr] = useState('')
  const list = annivs.map((a) => ({ a, n: nextOccur(a, today) })).sort((x, y) => x.n.days - y.n.days)

  async function create(e) {
    e.preventDefault()
    const e2 = await addAnniv({ title: f.title.trim(), kind: f.kind, date: f.date, remind_days: Math.min(90, Math.max(0, Number(f.remind_days) || 0)), note: f.note.trim() })
    setErr(e2)
    if (!e2) setF({ ...blank, kind: f.kind })
  }

  return (
    <>
      <TopBar title="วันสำคัญ" sub="วนทุกปี · เตือนล่วงหน้าตามที่ตั้ง" back />
      <div className="split">
        <section className="card">
          <div className="card-head"><h2>ทั้งหมด {annivs.length} วัน</h2><span className="sub">เรียงตามที่ใกล้ถึง</span></div>
          {list.length === 0 && <Empty icon="🎂" text="ยังไม่มีวันสำคัญ เพิ่มวันเกิดคนในบ้าน หรือวันต่อภาษีรถได้เลย" />}
          <div className="list">
            {list.map(({ a, n }) => (
              <div className="item" key={a.id}>
                <span className="anniv-emoji" aria-hidden="true">{annivKind(a.kind).emoji}</span>
                <div className="grow">
                  <div className="ellipsis">{a.title}</div>
                  <div className="sub">{dayLabel(n.date)}{a.kind !== 'renewal' && n.years > 0 ? ` · ครบ ${n.years} ปี` : ''} · เตือนก่อน
                    <select className="input sm-sel" value={a.remind_days} onChange={async (e) => setErr(await updateAnniv(a.id, { remind_days: Number(e.target.value) }))} aria-label="เตือนล่วงหน้า">
                      {[0, 1, 3, 7, 14, 30, 60, 90].map((d) => <option key={d} value={d}>{d === 0 ? 'วันนั้น' : `${d} วัน`}</option>)}
                    </select>
                  </div>
                  {a.note && <div className="sub">{a.note}</div>}
                </div>
                <span className={`tag ${n.days <= a.remind_days ? 'warn' : ''}`}>{n.days === 0 ? 'วันนี้!' : n.days === 1 ? 'พรุ่งนี้' : `อีก ${n.days} วัน`}</span>
                <button className="icon-btn sm" aria-label="ลบ" onClick={async () => window.confirm(`ลบ "${a.title}"?`) && setErr(await deleteAnniv(a.id))}><Icon.trash /></button>
              </div>
            ))}
          </div>
        </section>
        <form className="card" onSubmit={create}>
          <h2>เพิ่มวันสำคัญ</h2>
          <div className="chips" style={{ flexWrap: 'wrap' }}>
            {PRESETS.map(([t, k]) => <button type="button" key={t} className="chip" onClick={() => setF({ ...f, title: t, kind: k, remind_days: k === 'renewal' ? '30' : '7' })}>{t}</button>)}
          </div>
          <label className="field"><span>ชื่อ</span><input className="input" required maxLength={120} placeholder="เช่น วันเกิดแม่" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
          <div className="field"><span>ประเภท</span>
            <div className="area-grid">{ANNIV_KINDS.map((k) => <button type="button" key={k.key} className={`area-opt ${f.kind === k.key ? 'on' : ''}`} onClick={() => setF({ ...f, kind: k.key })}>{k.emoji} {k.label}</button>)}</div>
          </div>
          <label className="field"><span>{f.kind === 'birthday' ? 'วันเกิด (ใส่ปีเกิดจริง เพื่อบอกอายุ)' : f.kind === 'renewal' ? 'วันครบกำหนด' : 'วันที่ (ปีแรก)'}</span><input className="input" type="date" required value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
          <label className="field"><span>เตือนล่วงหน้า</span>
            <select className="input" value={f.remind_days} onChange={(e) => setF({ ...f, remind_days: e.target.value })}>
              {[0, 1, 3, 7, 14, 30, 60, 90].map((d) => <option key={d} value={d}>{d === 0 ? 'วันนั้น' : `${d} วัน`}</option>)}
            </select>
          </label>
          <label className="field"><span>โน้ต</span><input className="input" maxLength={500} placeholder="เช่น ทะเบียน กข 1234, ของขวัญที่ชอบ" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
          <button className="btn primary block" style={{ marginTop: 12 }} disabled={!f.title.trim() || !f.date}>เพิ่ม</button>
        </form>
      </div>
      {err && <div className="err" role="alert">{err}</div>}
    </>
  )
}
