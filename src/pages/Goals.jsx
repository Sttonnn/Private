import { useState } from 'react'
import { useApp } from '../lib/store'
import { commas, sanitizeDecimal, shortDate, todayISO } from '../lib/format'
import { AREAS, areaOf, goalProgress } from '../lib/life'
import { Bar, CatIcon, Empty, Icon, TopBar } from '../components/ui'

const blank = { title: '', area: 'health', target: '', unit: '', due_date: '', note: '' }

// เป้าหมายประจำปี: เลือกปี, จัดกลุ่มตามด้านของชีวิต, อัปเดตความคืบหน้าแบบตัวเลขหรือขั้นตอนย่อย
export default function Goals() {
  const { goals, addGoal, updateGoal, deleteGoal } = useApp()
  const thisYear = Number(todayISO().slice(0, 4))
  const [year, setYear] = useState(thisYear)
  const [f, setF] = useState(blank)
  const [open, setOpen] = useState(null) // id เป้าหมายที่กางรายละเอียด
  const [add, setAdd] = useState({}) // { [id]: ค่าที่จะบวกเพิ่ม }
  const [step, setStep] = useState({}) // { [id]: ข้อความขั้นตอนใหม่ }
  const [err, setErr] = useState('')
  const years = [...new Set([thisYear, thisYear + 1, ...goals.map((g) => g.year)])].sort((a, b) => b - a)
  const list = goals.filter((g) => g.year === year)
  const avg = list.length ? Math.round((list.reduce((n, g) => n + goalProgress(g), 0) / list.length) * 100) : 0

  async function create(e) {
    e.preventDefault()
    const e2 = await addGoal({ year, title: f.title.trim(), area: f.area, target: Number(f.target) || null, unit: f.unit.trim(), due_date: f.due_date || null, note: f.note.trim() })
    setErr(e2)
    if (!e2) setF({ ...blank, area: f.area })
  }
  const steps = (g) => (Array.isArray(g.steps) ? g.steps : [])
  const setSteps = async (g, next) => setErr(await updateGoal(g.id, { steps: next }))

  return (
    <>
      <TopBar title="เป้าหมายประจำปี" sub={`ทำได้เฉลี่ย ${avg}% · ${list.filter((g) => g.done).length}/${list.length} สำเร็จ`} back />
      <div className="chips" style={{ marginBottom: 10 }}>
        {years.map((y) => <button key={y} className={`chip ${y === year ? 'on' : ''}`} onClick={() => setYear(y)}>ปี {y + 543}</button>)}
      </div>
      <div className="split">
        <div className="stack">
          {list.length === 0 && <div className="card"><Empty icon="🎯" text={`ยังไม่มีเป้าหมายปี ${year + 543}`} /></div>}
          {AREAS.filter((a) => list.some((g) => g.area === a.key)).map((a) => (
            <section className="card" key={a.key}>
              <div className="card-head"><h2 className="row" style={{ gap: 8, margin: 0 }}><CatIcon value={a.icon} size="sm" />{a.label}</h2></div>
              <div className="list">
                {list.filter((g) => g.area === a.key).map((g) => {
                  const pct = goalProgress(g), st = steps(g), isOpen = open === g.id
                  return (
                    <div className="goal" key={g.id}>
                      <div className="item item-link" role="button" tabIndex={0} onClick={() => setOpen(isOpen ? null : g.id)}>
                        <input type="checkbox" checked={g.done} onClick={(e) => e.stopPropagation()} onChange={async () => setErr(await updateGoal(g.id, { done: !g.done }))} aria-label={`สำเร็จ ${g.title}`} />
                        <div className="grow">
                          <div className={g.done ? 'strike' : ''}>{g.title}</div>
                          <div className="sub">
                            {Number(g.target) > 0 ? `${commas(Number(g.current))} / ${commas(Number(g.target))} ${g.unit}` : st.length ? `${st.filter((s) => s.done).length}/${st.length} ขั้นตอน` : 'แตะเพื่อเพิ่มขั้นตอน'}
                            {g.due_date ? ` · ภายใน ${shortDate(g.due_date)}` : ''}
                          </div>
                          <Bar pct={pct} color="var(--c-income)" />
                        </div>
                        <b className="num">{Math.round(pct * 100)}%</b>
                      </div>
                      {isOpen && (
                        <div className="goal-body">
                          {Number(g.target) > 0 && (
                            <div className="row">
                              <input className="input num" inputMode="decimal" placeholder={`เพิ่ม (${g.unit || 'หน่วย'})`} value={commas(add[g.id] ?? '')} onChange={(e) => setAdd({ ...add, [g.id]: sanitizeDecimal(e.target.value) })} />
                              <button className="btn primary" disabled={!Number(add[g.id])} onClick={async () => { const e2 = await updateGoal(g.id, { current: Number(g.current) + Number(add[g.id]) }); setErr(e2); if (!e2) setAdd({ ...add, [g.id]: '' }) }}>+ เพิ่ม</button>
                            </div>
                          )}
                          {st.map((s, i) => (
                            <label className="item todo" key={i}>
                              <input type="checkbox" checked={!!s.done} onChange={() => setSteps(g, st.map((x, j) => (j === i ? { ...x, done: !x.done } : x)))} />
                              <span className={`grow ${s.done ? 'strike' : ''}`}>{s.text}</span>
                              <button className="icon-btn sm" aria-label="ลบขั้นตอน" onClick={(e) => { e.preventDefault(); setSteps(g, st.filter((_, j) => j !== i)) }}><Icon.trash /></button>
                            </label>
                          ))}
                          <div className="row">
                            <input className="input" placeholder="ขั้นตอนย่อย เช่น สมัครคอร์ส" value={step[g.id] ?? ''} onChange={(e) => setStep({ ...step, [g.id]: e.target.value })}
                              onKeyDown={(e) => { if (e.key === 'Enter' && step[g.id]?.trim()) { setSteps(g, [...st, { text: step[g.id].trim(), done: false }]); setStep({ ...step, [g.id]: '' }) } }} />
                            <button className="btn ghost" disabled={!step[g.id]?.trim()} onClick={() => { setSteps(g, [...st, { text: step[g.id].trim(), done: false }]); setStep({ ...step, [g.id]: '' }) }}>เพิ่ม</button>
                          </div>
                          {g.note && <p className="sub" style={{ margin: 0 }}>{g.note}</p>}
                          <button className="btn danger sm" onClick={async () => window.confirm(`ลบเป้าหมาย "${g.title}"?`) && setErr(await deleteGoal(g.id))}>ลบเป้าหมาย</button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
        <form className="card" onSubmit={create}>
          <h2>เพิ่มเป้าหมายปี {year + 543}</h2>
          <label className="field"><span>เป้าหมาย</span><input className="input" required maxLength={120} placeholder="เช่น วิ่งให้ได้ 500 กม., อ่านหนังสือ 12 เล่ม" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
          <div className="field"><span>ด้าน</span>
            <div className="area-grid">{AREAS.map((a) => <button type="button" key={a.key} className={`area-opt ${f.area === a.key ? 'on' : ''}`} onClick={() => setF({ ...f, area: a.key })}><CatIcon value={a.icon} size="sm" />{a.label}</button>)}</div>
          </div>
          <div className="grid2">
            <label className="field"><span>ตัวเลขเป้า (ไม่บังคับ)</span><input className="input num" inputMode="decimal" placeholder="เช่น 500" value={commas(f.target)} onChange={(e) => setF({ ...f, target: sanitizeDecimal(e.target.value) })} /></label>
            <label className="field"><span>หน่วย</span><input className="input" maxLength={20} placeholder="กม., เล่ม, บาท" value={f.unit} onChange={(e) => setF({ ...f, unit: e.target.value })} /></label>
          </div>
          <label className="field"><span>ภายในวันที่ (ไม่บังคับ)</span><input className="input" type="date" value={f.due_date} onChange={(e) => setF({ ...f, due_date: e.target.value })} /></label>
          <label className="field"><span>โน้ต</span><input className="input" maxLength={1000} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
          <button className="btn primary block" style={{ marginTop: 12 }} disabled={!f.title.trim()}>เพิ่มเป้าหมาย</button>
          <p className="sub" style={{ marginBottom: 0 }}>ไม่มีตัวเลขเป้าก็ได้ — แตะเป้าหมายแล้วเพิ่มขั้นตอนย่อย ความคืบหน้าจะคิดจากขั้นตอนที่ติ๊ก</p>
        </form>
      </div>
      {err && <div className="err" role="alert">{err}</div>}
    </>
  )
}
