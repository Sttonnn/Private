import { useState } from 'react'
import { useApp } from '../lib/store'
import { addDays, shortDate, todayISO } from '../lib/format'
import { DAY_NAMES, annivKind, goalCurrent, goalProgress, isDone, leaveUsed, nextOccur, planStatus, remindersOn, streakOf } from '../lib/life'
import { CatIcon, Icon } from '../components/ui'
import { Link } from '../lib/router'

// วันจันทร์ของสัปดาห์ (ใช้เป็น day ของ "โฟกัสสัปดาห์นี้")
const mondayOf = (iso) => addDays(iso, -((new Date(iso + 'T00:00:00').getDay() + 6) % 7))
const daysTo = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000)

// หน้าแรก "วันนี้" แบบ A + B (ผู้ใช้เลือก ธ.ค. 2569, ไม่เอาส่วนเช็กอินอารมณ์):
// หน้าตา: แบบ B "การ์ดสีพาสเทล" (ผู้ใช้เลือกจาก 5 แนว ธ.ค. 2569) — กล่องคนละสี + อีโมจิใหญ่
// A = 3 เรื่องสำคัญวันนี้ + ประจำวัน + สรุปวันตอนกลางคืน  ·  B = กล่อง Bento ภาพรวม (นับถอยหลัง, streak, เป้าหมายปี, วันลา/วันสำคัญ, โฟกัสสัปดาห์)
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

  return (
    <div className="ab-home">
      <div className="ab-head">
        <div>
          {/* จอคอมมีคำทักทายที่แถบบนแล้ว แสดงแค่วันที่ + วันที่เหลือของปี */}
          <div className="sub mobile-only">{DAY_NAMES[new Date().getDay()]} {shortDate(today)} · {greet}</div>
          <h1 className="mobile-only">สวัสดี{name ? ` ${name}` : ''} 👋</h1>
          <div className="sub"><span className="desk-only">{DAY_NAMES[new Date().getDay()]} {shortDate(today)} · </span>เหลืออีก {leftInYear} วันจะหมดปี {year + 543}</div>
        </div>
        <Link to="/settings" className="icon-btn mobile-only" aria-label="ตั้งค่า"><Icon.gear /></Link>
      </div>

      <div className="ab-a">
        <section className="card tile t-tasks">
          <div className="card-head"><Link to="/tasks" className="head-link"><h2>⭐ 3 เรื่องสำคัญวันนี้ <span className="chev" aria-hidden="true">›</span></h2></Link><span className="sub">{dayTasks.filter((t) => t.done).length}/{Math.max(dayTasks.length, 3)}</span></div>
          {carried.length > 0 && (
            <button className="carry" onClick={() => moveTasks(carried.map((t) => t.id), today)}>
              ↪ ค้างจากวันก่อน {carried.length} เรื่อง: {carried.slice(0, 2).map((t) => t.text).join(', ')}{carried.length > 2 ? '…' : ''} · <b>ยกมาวันนี้</b>
            </button>
          )}
          <div className="list">{dayTasks.map(row)}</div>
          {dayTasks.length < 3 && (
            <form className="row" onSubmit={addDay} style={{ marginTop: dayTasks.length ? 8 : 0 }}>
              <input className="input" maxLength={120} placeholder={dayTasks.length === 0 ? 'วันนี้อยากทำอะไรให้เสร็จ?' : 'เรื่องต่อไป…'} value={newTask} onChange={(e) => setNewTask(e.target.value)} />
              <button className="btn primary" disabled={!newTask.trim()}>เพิ่ม</button>
            </form>
          )}
        </section>

        <section className="card tile c-pink">
          <div className="card-head">
            <Link to="/reminders" className="head-link"><h2>⏰ ประจำวัน <span className="chev" aria-hidden="true">›</span></h2></Link>
            {bestNow > 0 ? <span className="pill-fire">🔥 {bestNow} วันติด</span> : <Link to="/reminders" className="link">จัดการ ›</Link>}
          </div>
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

        {/* สรุปวัน: ก่อน 6 โมงเย็นเป็นปุ่มชวน, หลังจากนั้นเปิดฟอร์มเลย, บันทึกแล้วแสดงข้อความ */}
        {jr && !jOpen ? (
          <div className="card tile c-sky">
            <div className="card-head"><Link to="/journal" className="head-link"><h2>🌙 สรุปวันนี้ <span className="chev" aria-hidden="true">›</span></h2></Link><button className="chip" onClick={() => setJOpen(true)}>แก้</button></div>
            <div>{jr.summary || '—'}</div>
            {jr.gratitude && <div className="sub">🙏 {jr.gratitude}</div>}
          </div>
        ) : jOpen || hour >= 18 ? (
          <form className="card tile ab-journal c-sky" onSubmit={async (e) => { e.preventDefault(); if (!(await saveJournal(today, { summary: jf.summary.trim(), gratitude: jf.gratitude.trim() }))) setJOpen(false) }}>
            <Link to="/journal" className="head-link"><h2>🌙 สรุปวันนี้ <span className="chev" aria-hidden="true">›</span></h2></Link>
            <input className="input" maxLength={300} placeholder="วันนี้เป็นยังไงบ้าง 1 บรรทัด" value={jf.summary} onChange={(e) => setJf({ ...jf, summary: e.target.value })} />
            <input className="input" maxLength={200} placeholder="ขอบคุณ 1 เรื่องวันนี้" value={jf.gratitude} onChange={(e) => setJf({ ...jf, gratitude: e.target.value })} style={{ marginTop: 8 }} />
            <button className="btn primary block" style={{ marginTop: 10 }} disabled={!jf.summary.trim() && !jf.gratitude.trim()}>บันทึก</button>
          </form>
        ) : (
          <div className="ab-night c-sky">
            <button className="ab-night-main" onClick={() => setJOpen(true)}>
              <b>🌙 คืนนี้</b>
              <span>สรุปวันนี้ 1 บรรทัด + ขอบคุณ 1 เรื่อง</span>
            </button>
            <Link to="/journal" className="ab-night-link">ย้อนหลัง ›</Link>
          </div>
        )}
      </div>

      <div className="ab-top bento">
        {nextPlan ? (
          <Link to={`/plan?id=${nextPlan.p.id}`} className="bt bt-big c-indigo">
            <span className="bt-em" aria-hidden="true">✈️</span>
            <span className="bt-lab">{nextPlan.st.state === 'now' ? 'กำลังเที่ยว' : 'ทริปถัดไป'}</span>
            <span className="bt-row">
              <b className="bt-title">{nextPlan.p.title}</b>
              {nextPlan.st.state === 'soon' && <span className="bt-count">{nextPlan.st.days}<small> วัน</small></span>}
            </span>
            <span className="bt-lab">{shortDate(nextPlan.p.start_date)}{nextPlan.p.place ? ` · ${nextPlan.p.place}` : ''}{Array.isArray(nextPlan.p.checklist) && nextPlan.p.checklist.length ? ` · เช็กลิสต์ ${nextPlan.p.checklist.filter((c) => c.done).length}/${nextPlan.p.checklist.length}` : ''}</span>
          </Link>
        ) : nextHoliday ? (
          <Link to="/year" className="bt bt-big c-indigo">
            <span className="bt-em" aria-hidden="true">🌴</span>
            <span className="bt-lab">วันหยุดถัดไป</span>
            <span className="bt-row"><b className="bt-title">{nextHoliday.text || 'วันหยุด'}</b><span className="bt-count">{daysTo(today, nextHoliday.day)}<small> วัน</small></span></span>
            <span className="bt-lab">{shortDate(nextHoliday.day)} · ยังไม่มีแผน แตะเพื่อวางแผน</span>
          </Link>
        ) : (
          <Link to="/plans" className="bt bt-big c-indigo">
            <span className="bt-em" aria-hidden="true">✈️</span>
            <span className="bt-lab">นับถอยหลัง</span>
            <b className="bt-title">ยังไม่มีทริป · เพิ่มแผนแรก ›</b>
          </Link>
        )}

        <Link to="/reminders" className="bt c-yellow">
          <span className="bt-em" aria-hidden="true">🔥</span><span className="bt-k">ทำต่อเนื่อง</span>
          <b className="bt-num">{bestNow}<small> วัน</small></b>
          <span className="bt-k">ดีที่สุด {bestEver}</span>
        </Link>
        <Link to="/goals" className="bt c-green">
          <span className="bt-em" aria-hidden="true">🎯</span><span className="bt-k">เป้าหมายปี {year + 543}</span>
          <b className="bt-num">{yearPct}%</b>
          <span className="bt-k">{yearGoals.filter((g) => g.done).length}/{yearGoals.length} สำเร็จ</span>
        </Link>
      </div>

      <div className="ab-bot bento">
        <Link to="/reminders" className="bt c-orange">
          <span className="bt-em" aria-hidden="true">✅</span><span className="bt-k">วันนี้ทำแล้ว</span>
          <b className="bt-num">{totalDone}<small>/{total}</small></b>
          <span className="bt-bar"><i style={{ width: `${total ? (totalDone / total) * 100 : 0}%` }} /></span>
        </Link>
        <Link to={showAnniv ? '/dates' : '/year'} className="bt c-sky">
          {showAnniv ? (
            <><span className="bt-k">วันสำคัญถัดไป</span><b className="bt-mid">{annivKind(nextAnniv.a.kind).emoji} {nextAnniv.a.title}</b><span className="bt-k">{nextAnniv.n.days === 0 ? 'วันนี้!' : `อีก ${nextAnniv.n.days} วัน`}</span></>
          ) : (
            <><span className="bt-em" aria-hidden="true">🌴</span><span className="bt-k">วันลาพักร้อน</span><b className="bt-num">{vacQuota ? vacLeft : '–'}<small>{vacQuota ? ' วัน' : ''}</small></b><span className="bt-k">{vacQuota ? `เหลือจาก ${vacQuota} วัน` : 'ตั้งสิทธิ์ในแพลนทั้งปี'}</span></>
          )}
        </Link>


        <section className="bt bt-big bt-focus c-lilac">
          <div className="row between"><Link to="/tasks#week" className="head-link"><b>🗓 โฟกัสสัปดาห์นี้ <span className="chev" aria-hidden="true">›</span></b></Link><span className="sub">{focus.filter((t) => t.done).length}/{focus.length} · {shortDate(weekStart)}–{shortDate(addDays(weekStart, 6))}</span></div>
          <div className="list">{focus.map(row)}</div>
          {focus.length < 5 && (
            <form className="row" onSubmit={addFocus} style={{ marginTop: 6 }}>
              <input className="input" maxLength={120} placeholder="เช่น วิ่งรวม 15 กม., ออมเพิ่ม 10,000" value={newFocus} onChange={(e) => setNewFocus(e.target.value)} />
              <button className="btn ghost" disabled={!newFocus.trim()}>เพิ่ม</button>
            </form>
          )}
        </section>
      </div>
    </div>
  )
}
