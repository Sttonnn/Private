import { useState } from 'react'
import { useApp } from '../lib/store'
import { addDays, dayLabel, monthLong, todayISO } from '../lib/format'
import { DAY_NAMES } from '../lib/life'
import { Empty, TopBar } from '../components/ui'

// สรุปวัน (บันทึก 1 บรรทัด + ขอบคุณ 1 เรื่อง) ย้อนหลังทั้งหมด จัดกลุ่มตามเดือน + จำนวนวันที่เขียนติดกัน
export default function Journal() {
  const { journal, saveJournal } = useApp()
  const today = todayISO()
  const jr = journal.find((j) => j.day === today)
  const [f, setF] = useState({ summary: jr?.summary ?? '', gratitude: jr?.gratitude ?? '' })
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const days = new Set(journal.map((j) => j.day))
  // เขียนติดกันกี่วัน (วันนี้ยังไม่เขียนไม่ตัด)
  let streak = 0
  for (let d = days.has(today) ? today : addDays(today, -1); days.has(d); d = addDays(d, -1)) streak++
  const list = [...journal].sort((a, b) => b.day.localeCompare(a.day))
  const months = [...new Set(list.map((j) => j.day.slice(0, 7)))]

  return (
    <>
      <TopBar title="สรุปวัน" sub={`เขียนแล้ว ${journal.length} วัน${streak > 1 ? ` · 🔥 ติดกัน ${streak} วัน` : ''}`} back />
      <div className="split">
        <div className="stack">
          {list.length === 0 && <div className="card"><Empty icon="🌙" text="ยังไม่มีบันทึก เริ่มเขียนคืนนี้ได้เลย" /></div>}
          {months.map((m) => (
            <section className="card" key={m}>
              <h2>{monthLong(m)}</h2>
              <div className="list">
                {list.filter((j) => j.day.startsWith(m)).map((j) => (
                  <div className="item jr-item" key={j.id}>
                    <div className="jr-date"><b>{Number(j.day.slice(8))}</b><span>{DAY_NAMES[new Date(j.day + 'T00:00:00').getDay()]}</span></div>
                    <div className="grow">
                      <div>{j.summary || '—'}</div>
                      {j.gratitude && <div className="sub">🙏 {j.gratitude}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
        <form className="card tile c-sky" onSubmit={async (e) => { e.preventDefault(); const e2 = await saveJournal(today, { summary: f.summary.trim(), gratitude: f.gratitude.trim() }); setErr(e2); setMsg(e2 ? '' : 'บันทึกแล้ว') }}>
          <h2>🌙 {dayLabel(today)}</h2>
          <label className="field"><span>วันนี้เป็นยังไงบ้าง</span><input className="input" maxLength={300} value={f.summary} onChange={(e) => setF({ ...f, summary: e.target.value })} /></label>
          <label className="field"><span>ขอบคุณ 1 เรื่อง</span><input className="input" maxLength={200} value={f.gratitude} onChange={(e) => setF({ ...f, gratitude: e.target.value })} /></label>
          <button className="btn primary block" style={{ marginTop: 12 }} disabled={!f.summary.trim() && !f.gratitude.trim()}>{jr ? 'บันทึกการแก้ไข' : 'บันทึก'}</button>
          {msg && <div className="ok">{msg}</div>}
        </form>
      </div>
      {err && <div className="err" role="alert">{err}</div>}
    </>
  )
}
