import { useApp } from '../lib/store'
import { dayLabel, monthLong, shortDate, todayISO, ymOf } from '../lib/format'
import { annivKind, goalCurrent, goalProgress, isDone, kindOf, nextOccur, planStatus, remindersOn, streakOf } from '../lib/life'
import { CatIcon, Empty, Icon, ScoreRing } from '../components/ui'
import { Link, navigate } from '../lib/router'

// หน้าแรก "วันนี้": สิ่งที่ต้องทำวันนี้ + ความคืบหน้าเป้าหมายปีนี้ + แผนที่ใกล้ถึง
export default function Today() {
  const { profile, session, goals, reminders, logs, plans, annivs, money, toggleDone } = useApp()
  const today = todayISO()
  const year = Number(today.slice(0, 4))
  const name = profile?.display_name || session?.user?.email?.split('@')[0] || ''
  const todays = remindersOn(reminders, today)
  const doneN = todays.filter((r) => isDone(logs, r.id, today)).length
  const yearGoals = goals.filter((g) => g.year === year)
  const gp = (g) => goalProgress({ ...g, current: goalCurrent(g, money) })
  const yearPct = yearGoals.length ? Math.round((yearGoals.reduce((n, g) => n + gp(g), 0) / yearGoals.length) * 100) : 0
  // วันสำคัญที่ใกล้ถึง: อยู่ในช่วงเตือนที่ตั้งไว้ หรือภายใน 30 วัน
  const soonDates = annivs.map((a) => ({ a, n: nextOccur(a, today) })).filter((x) => x.n.days <= Math.max(30, x.a.remind_days)).sort((x, y) => x.n.days - y.n.days).slice(0, 4)
  const upcoming = plans.map((p) => ({ p, st: planStatus(p, today) })).filter((x) => x.st.state === 'now' || x.st.state === 'soon')
    .sort((a, b) => (a.p.start_date || '').localeCompare(b.p.start_date || '')).slice(0, 3)
  const now = new Date().toTimeString().slice(0, 5)

  return (
    <div className="life-home">
      <div className="top mobile-only">
        <div><div className="sub">{monthLong(ymOf(today))}</div><h1>สวัสดี{name ? `, ${name}` : ''}</h1></div>
        <Link to="/settings" className="icon-btn" aria-label="ตั้งค่า"><Icon.gear /></Link>
      </div>

      <div className="life-left">
        {/* บัตรสรุปวันนี้ (สไตล์เดียวกับบัตรในแอปเงิน) */}
        <Link to="/reminders" className="life-hero">
          <div className="life-hero-head"><span>วันนี้ · {shortDate(today)}</span><span className="wl-tag">•••• TODAY</span></div>
          <div className="life-hero-main">
            <div><div className="life-big hnum">{doneN}<small>/{todays.length}</small></div><div>ทำแล้ววันนี้</div></div>
            <div className="life-hero-goal"><b className="hnum">{yearPct}%</b><span>เป้าหมายปี {year + 543}</span></div>
          </div>
          <div className="life-progress"><i style={{ width: `${todays.length ? (doneN / todays.length) * 100 : 0}%` }} /></div>
        </Link>

        <section className="card">
          <div className="card-head"><h2>ต้องทำวันนี้</h2><Link to="/reminders" className="link">จัดการ ›</Link></div>
          {todays.length === 0 && <div className="sub">ยังไม่มีแจ้งเตือนของวันนี้ <Link to="/reminders" className="link">+ เพิ่ม</Link></div>}
          <div className="list">
            {todays.map((r) => {
              const done = isDone(logs, r.id, today)
              const late = !done && r.time < now
              return (
                <label className={`item todo ${done ? 'done' : ''}`} key={r.id}>
                  <input type="checkbox" checked={done} onChange={() => toggleDone(r, today, !done)} aria-label={`ทำแล้ว ${r.title}`} />
                  <CatIcon value={r.icon} name={r.title} size="sm" />
                  <span className="grow"><span className="todo-t">{r.title}</span>{(() => { const k = streakOf(r, logs, today).cur; return k > 1 && <span className="streak"> 🔥{k}</span> })()}{r.note && <span className="sub"> · {r.note}</span>}</span>
                  <span className={`todo-time num ${late ? 'late' : ''}`}>{r.time}</span>
                </label>
              )
            })}
          </div>
        </section>
      </div>

      <div className="life-right">
        {soonDates.length > 0 && (
          <section className="card">
            <div className="card-head"><h2>วันสำคัญที่ใกล้ถึง</h2><Link to="/dates" className="link">ทั้งหมด ›</Link></div>
            <div className="list">
              {soonDates.map(({ a, n }) => (
                <Link to="/dates" className="item item-link" key={a.id}>
                  <span className="anniv-emoji" aria-hidden="true">{annivKind(a.kind).emoji}</span>
                  <div className="grow"><div className="ellipsis">{a.title}</div><div className="sub">{dayLabel(n.date)}{a.kind !== 'renewal' && n.years > 0 ? ` · ครบ ${n.years} ปี` : ''}</div></div>
                  <span className={`tag ${n.days <= a.remind_days ? 'warn' : ''}`}>{n.days === 0 ? 'วันนี้!' : n.days === 1 ? 'พรุ่งนี้' : `อีก ${n.days} วัน`}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
        <section className="card">
          <div className="card-head"><h2>แผนที่ใกล้ถึง</h2><Link to="/plans" className="link">ทั้งหมด ›</Link></div>
          {upcoming.length === 0 && <div className="sub">ยังไม่มีแผน <Link to="/plans" className="link">+ เพิ่มวันหยุด/ทริป</Link></div>}
          <div className="list">
            {upcoming.map(({ p, st }) => (
              <Link to={`/plan?id=${p.id}`} className="item item-link" key={p.id}>
                <CatIcon value={kindOf(p.kind).icon} />
                <div className="grow"><div className="ellipsis">{p.title}</div><div className="sub">{p.start_date ? dayLabel(p.start_date) : ''}{p.place ? ` · ${p.place}` : ''}</div></div>
                <span className={`tag ${st.state === 'now' ? 'paid' : ''}`}>{st.label}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-head"><h2>เป้าหมายปี {year + 543}</h2><Link to="/goals" className="link">ดูทั้งหมด ›</Link></div>
          {yearGoals.length === 0 ? <Empty icon="🎯" text="ยังไม่ได้ตั้งเป้าหมายปีนี้" action={<Link to="/goals" className="btn primary">ตั้งเป้าหมาย</Link>} /> : (
            <div className="goal-mini">
              <ScoreRing value={yearPct} size={110} />
              <div className="list grow">
                {yearGoals.slice(0, 4).map((g) => (
                  <div className="item item-link" key={g.id} role="button" tabIndex={0} onClick={() => navigate('/goals')}>
                    <span className="grow ellipsis">{g.done ? '✓ ' : ''}{g.title}</span><b className="num">{Math.round(gp(g) * 100)}%</b>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
