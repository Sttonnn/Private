import { useState } from 'react'
import { useApp } from '../lib/store'
import { addDays, shortDate, todayISO } from '../lib/format'
import { DAY_NAMES, annivKind, goalCurrent, goalProgress, isDone, leaveUsed, nextOccur, planStatus, remindersOn, streakOf } from '../lib/life'
import { CatIcon, Icon } from '../components/ui'
import { Link } from '../lib/router'

// วันจันทร์ของสัปดาห์ (ใช้เป็น day ของ "โฟกัสสัปดาห์นี้")
const mondayOf = (iso) => addDays(iso, -((new Date(iso + 'T00:00:00').getDay() + 6) % 7))
const daysTo = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000)

// หน้าแรก "วันนี้" — แบบ A "ดินน้ำมัน 3D (Clay)" (ผู้ใช้ไม่ถูกใจแบบแผ่นเดียว/กล่องสี แล้วขอ "แบบ 3D สวย ๆ" เลือกจาก 5 แบบ ธ.ค. 2569):
// การ์ดพองนุ่มมีแสงเงาด้านใน, บัตรนับถอยหลังม่วงไล่สีพร้อมอีโมจิใหญ่โผล่นอกการ์ด, กล่องคู่ 🔥 ต่อเนื่อง / 🎯 เป้าหมาย, ปุ่มติ๊กนูน
// เนื้อหาเดิม: 3 เรื่องสำคัญ, ประจำวัน, สรุปวัน, โฟกัสสัปดาห์, วันสำคัญ/วันลา (ไม่มีเช็กอินอารมณ์ ผู้ใช้ตัดออก) · หัวข้อทุกอันกดเข้าหน้าของมันได้
export default function Today() {
  const { profile, session, goals, reminders, logs, plans, annivs, notes, quotas, tasks, journal, money, toggleDone, addTask, updateTask, deleteTask, moveTasks, saveJournal } = useApp()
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

      <div className="cl-top">
        {/* บัตรนับถอยหลัง: ม่วงไล่สี นูน อีโมจิโผล่ออกนอกการ์ด */}
        <Link to={cd.to} className="clay cl-hero">
          <span className="cl-em" aria-hidden="true">{nextHoliday && !nextPlan ? '🌴' : '✈️'}</span>
          <span className="cl-k">{cd.k.replace(/ [✈️🌴]+$/u, '')}{cd.title && cd.n != null ? ` · ${cd.title}` : ''}</span>
          {cd.n != null ? <b className="cl-n">{cd.n}<small> วัน</small></b> : <b className="cl-title">{cd.title}</b>}
          {cd.sub && <span className="cl-k">{cd.sub}</span>}
        </Link>
        <div className="cl-pair">
          <Link to="/reminders" className="clay cl-tile"><span className="cl-em sm" aria-hidden="true">🔥</span><span className="cl-k">ทำติดกัน</span><b>{bestNow}<small> วัน</small></b><span className="cl-k">สูงสุด {bestEver}</span></Link>
          <Link to="/goals" className="clay cl-tile"><span className="cl-em sm" aria-hidden="true">🎯</span><span className="cl-k">เป้าหมายปี</span><b>{yearPct}%</b><span className="cl-k">{yearGoals.filter((g) => g.done).length}/{yearGoals.length} สำเร็จ</span></Link>
          <Link to="/reminders" className="clay cl-tile"><span className="cl-em sm" aria-hidden="true">✅</span><span className="cl-k">วันนี้ทำแล้ว</span><b>{totalDone}<small>/{total}</small></b><span className="bt-bar"><i style={{ width: `${total ? (totalDone / total) * 100 : 0}%` }} /></span></Link>
          <Link to={showAnniv ? '/dates' : '/year'} className="clay cl-tile">
            <span className="cl-em sm" aria-hidden="true">{showAnniv ? annivKind(nextAnniv.a.kind).emoji : '🌴'}</span>
            {showAnniv
              ? <><span className="cl-k">วันสำคัญถัดไป</span><b className="cl-mid">{nextAnniv.a.title}</b><span className="cl-k">{nextAnniv.n.days === 0 ? 'วันนี้!' : `อีก ${nextAnniv.n.days} วัน`}</span></>
              : <><span className="cl-k">วันลาพักร้อน</span><b>{vacQuota ? vacLeft : '–'}<small>{vacQuota ? ' วัน' : ''}</small></b><span className="cl-k">{vacQuota ? `เหลือจาก ${vacQuota}` : 'ตั้งสิทธิ์ในแพลนทั้งปี'}</span></>}
          </Link>
        </div>
      </div>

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
