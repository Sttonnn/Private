import { useState } from 'react'
import { useApp } from '../lib/store'
import { commas, sanitizeDecimal, shortDate, todayISO } from '../lib/format'
import { AREAS, GOAL_LINKS, MONTHS_TH, goalCurrent, goalHistory, goalPace, goalProgress, moneyByMonth, moneyNow, overdueSteps, planAt } from '../lib/life'
import { Bar, CatIcon, Empty, Icon, TopBar } from '../components/ui'

const blank = { title: '', area: 'health', target: '', unit: '', due_date: '', note: '', start_value: '', link: '' }

// เป้าหมายประจำปี: เลือกปี, จัดกลุ่มตามด้านของชีวิต, อัปเดตความคืบหน้าแบบตัวเลขหรือขั้นตอนย่อย
export default function Goals() {
  const { goals, checkins, money, addGoal, updateGoal, deleteGoal, setCheckin } = useApp()
  const thisYear = Number(todayISO().slice(0, 4))
  const [year, setYear] = useState(thisYear)
  const [f, setF] = useState(blank)
  const [open, setOpen] = useState(null) // id เป้าหมายที่กางรายละเอียด
  const [add, setAdd] = useState({}) // { [id]: ค่าที่จะบวกเพิ่ม }
  const [step, setStep] = useState({}) // { [id]: ข้อความขั้นตอนใหม่ }
  const [err, setErr] = useState('')
  const years = [...new Set([thisYear, thisYear + 1, ...goals.map((g) => g.year)])].sort((a, b) => b - a)
  const list = goals.filter((g) => g.year === year)
  // เป้าหมายที่ผูกแอปเงิน ใช้ยอดจริงแทน current ที่กรอกเอง
  const live = (g) => ({ ...g, current: goalCurrent(g, money) })
  const avg = list.length ? Math.round((list.reduce((n, g) => n + goalProgress(live(g)), 0) / list.length) * 100) : 0
  const ym = todayISO().slice(0, 7)
  // ค่าเริ่มต้นต้นปีของยอดจากแอปเงิน = ยอด ธ.ค. ปีก่อน (ถ้ามี) ไม่งั้นยอดปัจจุบัน
  const linkStart = (link) => { const h = moneyByMonth(link, money); return h[`${year - 1}-12`] ?? moneyNow(link, money) }

  async function create(e) {
    e.preventDefault()
    const e2 = await addGoal({ year, title: f.title.trim(), area: f.area, target: Number(f.target) || null, unit: f.unit.trim(), due_date: f.due_date || null, note: f.note.trim(), start_value: Number(f.start_value) || 0, link: f.link || null })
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
                  const cur = goalCurrent(g, money), pct = goalProgress({ ...g, current: cur }), st = steps(g), isOpen = open === g.id, pace = goalPace(g, cur), late = overdueSteps(g)
                  return (
                    <div className="goal" key={g.id}>
                      <div className="item item-link" role="button" tabIndex={0} onClick={() => setOpen(isOpen ? null : g.id)}>
                        <input type="checkbox" checked={g.done} onClick={(e) => e.stopPropagation()} onChange={async () => setErr(await updateGoal(g.id, { done: !g.done }))} aria-label={`สำเร็จ ${g.title}`} />
                        <div className="grow">
                          <div className={g.done ? 'strike' : ''}>{g.title}</div>
                          <div className="sub">
                            {Number(g.target) > 0 ? `${commas(Math.round(cur))} / ${commas(Number(g.target))} ${g.unit}` : st.length ? `${st.filter((s) => s.done).length}/${st.length} ขั้นตอน` : 'แตะเพื่อเพิ่มขั้นตอน'}
                            {g.due_date ? ` · ภายใน ${shortDate(g.due_date)}` : ''}
                          </div>
                          <Bar pct={pct} color="var(--c-income)" />
                          <div className="goal-tags">
                            {g.link && <span className="tag">💰 ดึงจากเงินของฉัน</span>}
                            {pace && <span className={`tag ${pace.state === 'ok' ? 'paid' : 'warn'}`}>{pace.state === 'ok' ? `ตามแผน${pace.diff > 0 ? ` (+${commas(Math.round(pace.diff))})` : ''}` : `ช้ากว่าแผน ${commas(Math.round(-pace.diff))} ${g.unit}`}</span>}
                            {pace && pace.perMonth > 0 && <span className="sub">ต้องได้อีกเดือนละ {commas(Math.round(pace.perMonth))} {g.unit}</span>}
                            {late.length > 0 && <span className="tag warn">เลยกำหนด {late.length} ขั้นตอน</span>}
                          </div>
                        </div>
                        <b className="num">{Math.round(pct * 100)}%</b>
                      </div>
                      {isOpen && (
                        <div className="goal-body">
                          {Number(g.target) > 0 && <PlanTable g={g} cur={cur} hist={goalHistory(g, checkins, money)} />}
                          {Number(g.target) > 0 && !g.link && (
                            <div className="row">
                              <input className="input num" inputMode="decimal" placeholder={`เพิ่ม (${g.unit || 'หน่วย'})`} value={commas(add[g.id] ?? '')} onChange={(e) => setAdd({ ...add, [g.id]: sanitizeDecimal(e.target.value) })} />
                              <button className="btn primary" disabled={!Number(add[g.id])} onClick={async () => { const v = Number(g.current) + Number(add[g.id]); const e2 = await updateGoal(g.id, { current: v }); setErr(e2); if (!e2) { setAdd({ ...add, [g.id]: '' }); await setCheckin(g.id, ym, v) } }}>+ เพิ่ม</button>
                            </div>
                          )}
                          {st.map((s, i) => (
                            <label className="item todo" key={i}>
                              <input type="checkbox" checked={!!s.done} onChange={() => setSteps(g, st.map((x, j) => (j === i ? { ...x, done: !x.done } : x)))} />
                              <span className={`grow ${s.done ? 'strike' : ''}`}>{s.text}{s.month && <span className={`tag ${!s.done && s.month < ym ? 'warn' : ''}`} style={{ marginLeft: 6 }}>{MONTHS_TH[Number(s.month.slice(5)) - 1]}</span>}</span>
                              <select className="input sm-sel" value={s.month || ''} onChange={(e) => setSteps(g, st.map((x, j) => (j === i ? { ...x, month: e.target.value || null } : x)))} aria-label="เดือนที่ตั้งใจทำ">
                                <option value="">เดือน…</option>
                                {MONTHS_TH.map((m, k) => <option key={k} value={`${g.year}-${String(k + 1).padStart(2, '0')}`}>{m}</option>)}
                              </select>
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
          <label className="field"><span>ดึงความคืบหน้าจาก</span>
            <select className="input" value={f.link} onChange={(e) => { const link = e.target.value; setF(link ? { ...f, link, area: 'money', unit: 'บาท', start_value: String(Math.round(linkStart(link))) } : { ...f, link: '' }) }}>
              <option value="">กรอกเอง</option>
              {GOAL_LINKS.map((l) => <option key={l.key} value={l.key}>{l.label}</option>)}
            </select>
          </label>
          <div className="grid2">
            <label className="field"><span>ตัวเลขเป้า (ไม่บังคับ)</span><input className="input num" inputMode="decimal" placeholder="เช่น 500" value={commas(f.target)} onChange={(e) => setF({ ...f, target: sanitizeDecimal(e.target.value) })} /></label>
            <label className="field"><span>หน่วย</span><input className="input" maxLength={20} placeholder="กม., เล่ม, บาท" value={f.unit} onChange={(e) => setF({ ...f, unit: e.target.value })} /></label>
          </div>
          {Number(f.target) > 0 && <label className="field"><span>ค่าตอนต้นปี (ไว้แบ่งแผนรายเดือน)</span><input className="input num" inputMode="decimal" placeholder="0" value={commas(f.start_value)} onChange={(e) => setF({ ...f, start_value: sanitizeDecimal(e.target.value) })} /></label>}
          <label className="field"><span>ภายในวันที่ (ไม่บังคับ)</span><input className="input" type="date" value={f.due_date} onChange={(e) => setF({ ...f, due_date: e.target.value })} /></label>
          <label className="field"><span>โน้ต</span><input className="input" maxLength={1000} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
          <button className="btn primary block" style={{ marginTop: 12 }} disabled={!f.title.trim()}>เพิ่มเป้าหมาย</button>
          <p className="sub" style={{ marginBottom: 0 }}>มีตัวเลขเป้า → แอปแบ่งเป็นแผนรายเดือน/ไตรมาสให้ และบอกว่าตามแผนหรือช้ากว่า · ไม่มีตัวเลข → เพิ่มขั้นตอนย่อยและกำหนดเดือนของแต่ละขั้นได้</p>
        </form>
      </div>
      {err && <div className="err" role="alert">{err}</div>}
    </>
  )
}

// ตารางแผนรายเดือน/ไตรมาส: แผน (เส้นตรงจากค่าต้นปีถึงเป้า) เทียบกับที่ทำได้จริงสิ้นแต่ละเดือน
function PlanTable({ g, cur, hist }) {
  const [q, setQ] = useState(false)
  const now = todayISO(), nowY = Number(now.slice(0, 4)), nowM = Number(now.slice(5, 7))
  const ymOf = (m) => `${g.year}-${String(m).padStart(2, '0')}`
  // ค่าจริงสิ้นเดือน m: เดือนปัจจุบันใช้ค่าล่าสุด, เดือนที่ผ่านมาใช้ประวัติ (ไม่มีให้ใช้ค่าก่อนหน้า), อนาคต = ว่าง
  const actual = (m) => {
    if (g.year > nowY || (g.year === nowY && m > nowM)) return null
    if (g.year === nowY && m === nowM) return cur
    for (let k = m; k >= 1; k--) if (hist[ymOf(k)] != null) return hist[ymOf(k)]
    return null
  }
  const rows = (q ? [3, 6, 9, 12] : Array.from({ length: 12 }, (_, i) => i + 1)).map((m) => ({ m, plan: planAt(g, m), act: actual(m) }))
  return (
    <div className="plan-tbl">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <b>แผน{q ? 'รายไตรมาส' : 'รายเดือน'}</b>
        <div className="chips"><button className={`chip ${!q ? 'on' : ''}`} onClick={() => setQ(false)}>เดือน</button><button className={`chip ${q ? 'on' : ''}`} onClick={() => setQ(true)}>ไตรมาส</button></div>
      </div>
      <table>
        <thead><tr><th>{q ? 'ไตรมาส' : 'เดือน'}</th><th>ควรถึง</th><th>ทำได้</th><th /></tr></thead>
        <tbody>
          {rows.map(({ m, plan, act }) => (
            <tr key={m} className={g.year === nowY && (q ? Math.ceil(nowM / 3) * 3 === m : nowM === m) ? 'cur' : ''}>
              <td>{q ? `Q${m / 3}` : MONTHS_TH[m - 1]}</td>
              <td className="num">{commas(Math.round(plan))}</td>
              <td className="num">{act == null ? '–' : commas(Math.round(act))}</td>
              <td>{act == null ? '' : act >= plan - Math.abs(Number(g.target) - Number(g.start_value || 0)) * 0.03 ? <span className="ok-dot">✓</span> : <span className="bad-dot">ช้า</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
