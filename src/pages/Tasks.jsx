import { useEffect, useState } from 'react'
import { useApp } from '../lib/store'
import { addDays, dayLabel, shortDate, todayISO } from '../lib/format'
import { Empty, Icon, TopBar } from '../components/ui'

const mondayOf = (iso) => addDays(iso, -((new Date(iso + 'T00:00:00').getDay() + 6) % 7))

// "3 เรื่องสำคัญ" + "โฟกัสสัปดาห์" แบบเต็มหน้า: วันนี้, งานค้าง (ยกมาวันนี้ทีละเรื่อง), ย้อนหลัง 30 วัน
export default function Tasks() {
  const { tasks, addTask, updateTask, deleteTask, moveTasks } = useApp()
  const today = todayISO()
  const week = mondayOf(today)
  const [t, setT] = useState('')
  const [w, setW] = useState('')
  const [err, setErr] = useState('')
  // มาจากหัวข้อ "โฟกัสสัปดาห์นี้" ในหน้าแรก → เลื่อนลงไปส่วนสัปดาห์
  useEffect(() => { if (window.location.hash === '#week') document.getElementById('week')?.scrollIntoView({ block: 'start' }) }, [])
  const day = tasks.filter((x) => x.scope === 'day')
  const todayList = day.filter((x) => x.day === today)
  const carried = day.filter((x) => x.day < today && !x.done)
  const pastDays = [...new Set(day.filter((x) => x.day < today).map((x) => x.day))].sort().reverse()
  const weekTasks = tasks.filter((x) => x.scope === 'week')
  const thisWeek = weekTasks.filter((x) => x.day === week)
  const pastWeeks = [...new Set(weekTasks.filter((x) => x.day < week).map((x) => x.day))].sort().reverse()

  const row = (x, extra) => (
    <label className={`item todo ${x.done ? 'done' : ''}`} key={x.id}>
      <input type="checkbox" checked={x.done} onChange={async () => setErr(await updateTask(x.id, { done: !x.done }))} aria-label={`เสร็จแล้ว ${x.text}`} />
      <span className="grow todo-t">{x.text}</span>
      {extra}
      <button className="icon-btn sm" aria-label={`ลบ ${x.text}`} onClick={async (e) => { e.preventDefault(); setErr(await deleteTask(x.id)) }}><Icon.trash /></button>
    </label>
  )

  return (
    <>
      <TopBar title="เรื่องสำคัญ & โฟกัส" sub="วันละ 3 เรื่อง · สัปดาห์ละไม่เกิน 5 เรื่อง" back />
      <div className="split">
        <div className="stack">
          <section className="card tile t-tasks">
            <div className="card-head"><h2>⭐ วันนี้</h2><span className="sub">{todayList.filter((x) => x.done).length}/{Math.max(todayList.length, 3)}</span></div>
            <div className="list">{todayList.map((x) => row(x))}</div>
            {todayList.length < 3 && (
              <form className="row" style={{ marginTop: 8 }} onSubmit={async (e) => { e.preventDefault(); const e2 = await addTask({ scope: 'day', day: today, text: t.trim() }); setErr(e2); if (!e2) setT('') }}>
                <input className="input" maxLength={120} placeholder="วันนี้อยากทำอะไรให้เสร็จ?" value={t} onChange={(e) => setT(e.target.value)} />
                <button className="btn primary" disabled={!t.trim()}>เพิ่ม</button>
              </form>
            )}
          </section>
          {carried.length > 0 && (
            <section className="card tile c-orange">
              <div className="card-head"><h2>↪ ค้างจากวันก่อน ({carried.length})</h2><button className="chip" onClick={async () => setErr(await moveTasks(carried.map((x) => x.id), today))}>ยกมาวันนี้ทั้งหมด</button></div>
              <div className="list">{carried.map((x) => row(x, <><span className="sub">{dayLabel(x.day)}</span><button className="chip" onClick={async (e) => { e.preventDefault(); setErr(await moveTasks([x.id], today)) }}>ยกมา</button></>))}</div>
            </section>
          )}
          <section className="card">
            <h2>ย้อนหลัง 30 วัน</h2>
            {pastDays.length === 0 && <Empty icon="📒" text="ยังไม่มีประวัติ" />}
            {pastDays.map((d) => {
              const l = day.filter((x) => x.day === d)
              return (
                <div key={d} className="hist-day">
                  <div className="row between"><b>{dayLabel(d)}</b><span className="sub">เสร็จ {l.filter((x) => x.done).length}/{l.length}</span></div>
                  {l.map((x) => <div key={x.id} className={`sub ${x.done ? '' : 'miss'}`}>{x.done ? '✓' : '○'} {x.text}</div>)}
                </div>
              )
            })}
          </section>
        </div>
        <div className="stack" id="week">
          <section className="card tile c-lilac">
            <div className="card-head"><h2>🗓 โฟกัสสัปดาห์นี้</h2><span className="sub">{shortDate(week)}–{shortDate(addDays(week, 6))}</span></div>
            <div className="list">{thisWeek.map((x) => row(x))}</div>
            {thisWeek.length < 5 && (
              <form className="row" style={{ marginTop: 8 }} onSubmit={async (e) => { e.preventDefault(); const e2 = await addTask({ scope: 'week', day: week, text: w.trim() }); setErr(e2); if (!e2) setW('') }}>
                <input className="input" maxLength={120} placeholder="เช่น วิ่งรวม 15 กม., ออมเพิ่ม 10,000" value={w} onChange={(e) => setW(e.target.value)} />
                <button className="btn primary" disabled={!w.trim()}>เพิ่ม</button>
              </form>
            )}
          </section>
          {pastWeeks.length > 0 && (
            <section className="card">
              <h2>สัปดาห์ก่อน ๆ</h2>
              {pastWeeks.map((d) => {
                const l = weekTasks.filter((x) => x.day === d)
                return (
                  <div key={d} className="hist-day">
                    <div className="row between"><b>{shortDate(d)}–{shortDate(addDays(d, 6))}</b><span className="sub">เสร็จ {l.filter((x) => x.done).length}/{l.length}</span></div>
                    {l.map((x) => <div key={x.id} className={`sub ${x.done ? '' : 'miss'}`}>{x.done ? '✓' : '○'} {x.text}</div>)}
                  </div>
                )
              })}
            </section>
          )}
        </div>
      </div>
      {err && <div className="err" role="alert">{err}</div>}
    </>
  )
}
