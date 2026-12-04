import { useState } from 'react'
import { useApp } from '../lib/store'
import { addDays, shortDate, todayISO } from '../lib/format'
import { AREAS, DAY_NAMES, annivKind, petDues, petKind, petLogKind, goalCurrent, goalProgress, isDone, leaveUsed, nextOccur, planStatus, remindersOn, streakOf } from '../lib/life'
import { CatIcon, Icon } from '../components/ui'
import Island from '../components/Island'
import PetPhoto from '../components/PetPhoto'
import { Link } from '../lib/router'

// วันจันทร์ของสัปดาห์ (ใช้เป็น day ของ "โฟกัสสัปดาห์นี้")
const mondayOf = (iso) => addDays(iso, -((new Date(iso + 'T00:00:00').getDay() + 6) % 7))
const daysTo = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000)

// ส่วนบนเป็นเกาะลอยฟ้า 3 มิติ (แบบ C Digital Twin ผู้ใช้เลือก ธ.ค. 2569 — แทนบัตรนับถอยหลัง + กล่อง 4 ใบ)
// หน้าแรก "วันนี้" — แบบ A "ดินน้ำมัน 3D (Clay)" (ผู้ใช้ไม่ถูกใจแบบแผ่นเดียว/กล่องสี แล้วขอ "แบบ 3D สวย ๆ" เลือกจาก 5 แบบ ธ.ค. 2569):
// การ์ดพองนุ่มมีแสงเงาด้านใน, บัตรนับถอยหลังม่วงไล่สีพร้อมอีโมจิใหญ่โผล่นอกการ์ด, กล่องคู่ 🔥 ต่อเนื่อง / 🎯 เป้าหมาย, ปุ่มติ๊กนูน
// เนื้อหาเดิม: 3 เรื่องสำคัญ, ประจำวัน, สรุปวัน, โฟกัสสัปดาห์, วันสำคัญ/วันลา (ไม่มีเช็กอินอารมณ์ ผู้ใช้ตัดออก) · หัวข้อทุกอันกดเข้าหน้าของมันได้
export default function Today() {
  const { profile, session, goals, reminders, logs, plans, annivs, notes, quotas, tasks, journal, money, pets, petLogs, toggleDone, addTask, updateTask, deleteTask, moveTasks, saveJournal } = useApp()
  const today = todayISO()
  const year = Number(today.slice(0, 4))
  const hour = new Date().getHours()
  const name = profile?.display_name || session?.user?.email?.split('@')[0] || ''
  const greet = hour < 12 ? 'อรุณสวัสดิ์ ☀️' : hour < 17 ? 'สวัสดีตอนบ่าย' : 'สวัสดีตอนเย็น 🌙'
  const leftInYear = daysTo(today, `${year}-12-31`)

  // A) 3 เรื่องสำคัญ (งานที่ยังไม่เสร็จของวันก่อน ยกมาวันนี้ได้ในแตะเดียว)
  const dayTasks = tasks.filter((t) => t.scope === 'day' && t.day === today)
  const carried = tasks.filter((t) => t.scope === 'day' && t.day < today && !t.done)
  const [newTask, setNewTask] = useState('')
  // ประจำวัน
  const todays = remindersOn(reminders, today)
  const doneN = todays.filter((r) => isDone(logs, r.id, today)).length
  const streaks = reminders.filter((r) => r.active).map((r) => streakOf(r, logs, today))
  const bestNow = Math.max(0, ...streaks.map((s) => s.cur))
  const bestEver = Math.max(0, ...streaks.map((s) => s.best))
  const now = new Date().toTimeString().slice(0, 5)
  // สรุปวัน
  const jr = journal.find((j) => j.day === today)
  const [jOpen, setJOpen] = useState(false)
  const [jf, setJf] = useState({ summary: jr?.summary ?? '', gratitude: jr?.gratitude ?? '' })

  // B) Bento
  const weekStart = mondayOf(today)
  const focus = tasks.filter((t) => t.scope === 'week' && t.day === weekStart)
  const [newFocus, setNewFocus] = useState('')
  const yearGoals = goals.filter((g) => g.year === year)
  const yearPct = yearGoals.length ? Math.round((yearGoals.reduce((n, g) => n + goalProgress({ ...g, current: goalCurrent(g, money) }), 0) / yearGoals.length) * 100) : 0
  // นับถอยหลัง: แผนที่ใกล้ถึงก่อน ไม่มีแผนใช้วันหยุดถัดไปจากแพลนทั้งปี
  const nextPlan = plans.map((p) => ({ p, st: planStatus(p, today) })).filter((x) => x.st.state === 'soon' || x.st.state === 'now')
    .sort((a, b) => a.p.start_date.localeCompare(b.p.start_date))[0]
  const nextHoliday = notes.filter((n) => n.holiday && n.day > today).sort((a, b) => a.day.localeCompare(b.day))[0]
  const nextAnniv = annivs.map((a) => ({ a, n: nextOccur(a, today) })).sort((x, y) => x.n.days - y.n.days)[0]
  const showAnniv = nextAnniv && nextAnniv.n.days <= 30
  const vacQuota = Number(quotas.find((q) => q.year === year && q.kind === 'vacation')?.days ?? 0)
  const vacLeft = vacQuota - leaveUsed(notes, year).vacation

  // ตึกบนเกาะ: ด้านของชีวิตที่มีเป้าหมายปีนี้ (มากสุด 3 ด้าน เรียงตามจำนวนเป้าหมาย) สูงตามความคืบหน้าเฉลี่ย
  const buildings = AREAS.map((ar) => {
    const gs = yearGoals.filter((g) => g.area === ar.key)
    return { area: ar.key, label: ar.label.split('/')[0], n: gs.length, pct: gs.length ? gs.reduce((n, g) => n + goalProgress({ ...g, current: goalCurrent(g, money) }), 0) / gs.length : 0 }
  }).filter((b) => b.n > 0).sort((a, b) => b.n - a.n).slice(0, 3)


  const total = todays.length + dayTasks.length
  const totalDone = doneN + dayTasks.filter((t) => t.done).length

  async function addDay(e) {
    e.preventDefault()
    if (!newTask.trim() || dayTasks.length >= 3) return
    if (!(await addTask({ scope: 'day', day: today, text: newTask.trim() }))) setNewTask('')
  }
  async function addFocus(e) {
    e.preventDefault()
    if (!newFocus.trim()) return
    if (!(await addTask({ scope: 'week', day: weekStart, text: newFocus.trim() }))) setNewFocus('')
  }
  const row = (t) => (
    <label className={`item todo ${t.done ? 'done' : ''}`} key={t.id}>
      <input type="checkbox" checked={t.done} onChange={() => updateTask(t.id, { done: !t.done })} aria-label={`เสร็จแล้ว ${t.text}`} />
      <span className="grow todo-t">{t.text}</span>
      <button className="icon-btn sm" aria-label={`ลบ ${t.text}`} onClick={(e) => { e.preventDefault(); deleteTask(t.id) }}><Icon.trash /></button>
    </label>
  )

  // หัวข้อของแต่ละส่วน (กดเข้าหน้าของมัน)
  const head = (to, title, right) => (
    <div className="sh-head">
      <Link to={to} className="head-link"><b>{title} <span className="chev" aria-hidden="true">›</span></b></Link>
      {right}
    </div>
  )
  // นับถอยหลังบนหัว: ทริปถัดไป → วันหยุดถัดไป → ชวนเพิ่มแผน
  const cd = nextPlan
    ? { to: `/plan?id=${nextPlan.p.id}`, k: nextPlan.st.state === 'now' ? 'กำลังเที่ยว ✈️' : 'ทริปถัดไป ✈️', title: nextPlan.p.title, n: nextPlan.st.state === 'soon' ? nextPlan.st.days : null, sub: `${shortDate(nextPlan.p.start_date)}${nextPlan.p.place ? ` · ${nextPlan.p.place}` : ''}` }
    : nextHoliday
      ? { to: '/year', k: 'วันหยุดถัดไป 🌴', title: nextHoliday.text || 'วันหยุด', n: daysTo(today, nextHoliday.day), sub: shortDate(nextHoliday.day) }
      : { to: '/plans', k: 'นับถอยหลัง ✈️', title: 'ยังไม่มีทริป · เพิ่มแผนแรก ›', n: null, sub: '' }

  return (
    <div className="cl-home">
      <div className="cl-head">
        <div>
          <div className="sub">{DAY_NAMES[new Date().getDay()]} {shortDate(today)} · <span className="mobile-only">{greet} · </span>เหลืออีก {leftInYear} วันจะหมดปี {year + 543}</div>
          <h1 className="mobile-only">สวัสดี{name ? ` ${name}` : ''} 👋</h1>
        </div>
        <Link to="/settings" className="icon-btn mobile-only" aria-label="ตั้งค่า"><Icon.gear /></Link>
      </div>

      {/* เกาะลอยฟ้า 3 มิติ (แบบ C Digital Twin): ตึก = เป้าหมายแต่ละด้าน, ป้ายรอบเกาะ = ตัวเลขสำคัญ */}
      <div className="cl-top">
        <Island
          buildings={buildings}
          plane={!!nextPlan}
          pins={[
            { pos: 'tl', to: cd.to, k: cd.n != null ? `${nextHoliday && !nextPlan ? '🌴' : '✈️'} ${cd.title}` : '✈️ นับถอยหลัง', v: cd.n != null ? `${cd.n} วัน` : 'เพิ่มแผนแรก ›' },
            { pos: 'tr', to: '/reminders', k: '🔥 ทำติดกัน', v: `${bestNow} วัน` },
            { pos: 'ml', to: '/goals', k: '🎯 เป้าหมายปี', v: `${yearPct}%` },
            showAnniv
              ? { pos: 'bl', to: '/dates', k: `${annivKind(nextAnniv.a.kind).emoji} ${nextAnniv.a.title}`, v: nextAnniv.n.days === 0 ? 'วันนี้!' : `อีก ${nextAnniv.n.days} วัน` }
              : { pos: 'bl', to: '/year', k: '🌴 วันลาเหลือ', v: vacQuota ? `${vacLeft} วัน` : '–' },
            { pos: 'br', to: '/reminders', k: '✅ วันนี้', v: `${totalDone}/${total}`, accent: true },
          ]}
        />
      </div>

      {/* แถบ "สัตว์เลี้ยงของฉัน": รูปจริงของน้อง + นับถอยหลังนัดถัดไป (ผู้ใช้ขอ ธ.ค. 2569) */}
      <section className="cl-pets">
        {head('/pets', '🐾 สัตว์เลี้ยงของฉัน', null)}
        <div className="pet-strip">
          {pets.map((pt) => {
            const pl = petLogs.filter((l) => l.pet_id === pt.id)
            const nx = petDues(pl, today)[0]
            const wt = pl.find((l) => l.kind === 'weight' && l.value != null)
            return (
              <Link key={pt.id} to={`/pet?id=${pt.id}`} className="clay pet-chip">
                <PetPhoto pet={pt} size={68} />
                <span className="pet-chip-body">
                  <b>{pt.name}</b>
                  {nx ? (
                    <>
                      <span className={`pet-chip-n ${nx.days <= 3 ? 'warn' : ''}`}>{nx.days < 0 ? `เลย ${-nx.days}` : nx.days === 0 ? 'วันนี้!' : nx.days}<small>{nx.days > 0 ? ' วัน' : nx.days < 0 ? ' วัน' : ''}</small></span>
                      <span className="sub ellipsis">{petLogKind(nx.log.kind).emoji} {nx.log.title || petLogKind(nx.log.kind).label}</span>
                    </>
                  ) : <span className="sub">{wt ? `⚖️ ${wt.value} กก.` : 'ยังไม่มีนัด'}</span>}
                </span>
              </Link>
            )
          })}
          <Link to="/pets" className="clay pet-chip pet-add"><span className="pet-photo emoji" style={{ width: 68, height: 68, fontSize: 30 }} aria-hidden="true">＋</span><span className="pet-chip-body"><b>{pets.length ? 'เพิ่มน้อง' : 'เพิ่มสัตว์เลี้ยง'}</b><span className="sub">{pets.length ? 'ตัวใหม่' : 'วัคซีน · น้ำหนัก · นัดหมอ'}</span></span></Link>
        </div>
      </section>

      <div className="cl-a">
        <section className="clay cl-card">
          {head('/tasks', '⭐ 3 เรื่องสำคัญวันนี้', <span className="sub">{dayTasks.filter((t) => t.done).length}/{Math.max(dayTasks.length, 3)}</span>)}
          {carried.length > 0 && (
            <button className="carry" onClick={() => moveTasks(carried.map((t) => t.id), today)}>
              ↪ ค้างจากวันก่อน {carried.length} เรื่อง: {carried.slice(0, 2).map((t) => t.text).join(', ')}{carried.length > 2 ? '…' : ''} · <b>ยกมาวันนี้</b>
            </button>
          )}
          <div className="list">{dayTasks.map(row)}</div>
          {dayTasks.length < 3 && (
            <form className="b-add" onSubmit={addDay}>
              <input className="input" maxLength={120} placeholder={dayTasks.length === 0 ? '+ วันนี้อยากทำอะไรให้เสร็จ?' : '+ เรื่องต่อไป…'} value={newTask} onChange={(e) => setNewTask(e.target.value)} />
              {newTask.trim() && <button className="btn primary sm">เพิ่ม</button>}
            </form>
          )}
        </section>

        <section className="clay cl-card">
          {head('/reminders', '⏰ ประจำวัน', bestNow > 0 ? <span className="pill-fire">🔥 {bestNow} วันติด</span> : <span className="sub">{doneN}/{todays.length}</span>)}
          {todays.length === 0 && <div className="sub">ยังไม่มีแจ้งเตือนของวันนี้ <Link to="/reminders" className="link">+ เพิ่ม</Link></div>}
          <div className="list">
            {todays.map((r) => {
              const done = isDone(logs, r.id, today)
              const k = streakOf(r, logs, today).cur
              return (
                <label className={`item todo ${done ? 'done' : ''}`} key={r.id}>
                  <input type="checkbox" checked={done} onChange={() => toggleDone(r, today, !done)} aria-label={`ทำแล้ว ${r.title}`} />
                  <CatIcon value={r.icon} name={r.title} size="sm" />
                  <span className="grow"><span className="todo-t">{r.title}</span>{k > 1 && <span className="streak"> 🔥{k}</span>}</span>
                  <span className={`todo-time num ${!done && r.time < now ? 'late' : ''}`}>{r.time}</span>
                </label>
              )
            })}
          </div>
        </section>
      </div>

      <div className="cl-b">
        {/* สรุปวัน: ก่อน 6 โมงเย็นเป็นปุ่มชวน, หลังจากนั้นเปิดช่องเขียน, บันทึกแล้วแสดงข้อความ */}
        <section className="clay cl-card cl-night">
          {head('/journal', '🌙 สรุปวันนี้', jr && !jOpen ? <button className="chip" onClick={() => setJOpen(true)}>แก้</button> : null)}
          {jr && !jOpen ? (
            <div className="b-jr"><div>{jr.summary || '—'}</div>{jr.gratitude && <div className="sub">🙏 {jr.gratitude}</div>}</div>
          ) : jOpen || hour >= 18 ? (
            <form onSubmit={async (e) => { e.preventDefault(); if (!(await saveJournal(today, { summary: jf.summary.trim(), gratitude: jf.gratitude.trim() }))) setJOpen(false) }}>
              <input className="input" maxLength={300} placeholder="วันนี้เป็นยังไงบ้าง 1 บรรทัด" value={jf.summary} onChange={(e) => setJf({ ...jf, summary: e.target.value })} />
              <input className="input" maxLength={200} placeholder="ขอบคุณ 1 เรื่องวันนี้" value={jf.gratitude} onChange={(e) => setJf({ ...jf, gratitude: e.target.value })} style={{ marginTop: 8 }} />
              <button className="btn primary block" style={{ marginTop: 10 }} disabled={!jf.summary.trim() && !jf.gratitude.trim()}>บันทึก</button>
            </form>
          ) : (
            <button className="b-invite" onClick={() => setJOpen(true)}>คืนนี้เขียน 1 บรรทัด + ขอบคุณ 1 เรื่อง <span aria-hidden="true">✎</span></button>
          )}
        </section>

        <section className="clay cl-card">
          {head('/tasks#week', '🗓 โฟกัสสัปดาห์นี้', <span className="sub">{focus.filter((t) => t.done).length}/{focus.length} · {shortDate(weekStart)}–{shortDate(addDays(weekStart, 6))}</span>)}
          <div className="list">{focus.map(row)}</div>
          {focus.length < 5 && (
            <form className="b-add" onSubmit={addFocus}>
              <input className="input" maxLength={120} placeholder="+ เช่น วิ่งรวม 15 กม., ออมเพิ่ม 10,000" value={newFocus} onChange={(e) => setNewFocus(e.target.value)} />
              {newFocus.trim() && <button className="btn primary sm">เพิ่ม</button>}
            </form>
          )}
        </section>
      </div>
    </div>
  )
}
