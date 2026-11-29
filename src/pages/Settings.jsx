import { useState } from 'react'
import { useApp } from '../lib/store'
import { MONEY_APP_URL, TopBar } from '../components/ui'
import { POP_COLORS, getPop, getTheme, setPop, setTheme } from '../lib/theme'
import { notifyOn } from '../lib/notify'

export default function Settings() {
  const { profile, updateProfile, signOut, session } = useApp()
  const [theme, setThemeState] = useState(getTheme())
  const pick = (t) => { setTheme(t); setThemeState(t) }
  const [pop, setPopState] = useState(getPop())
  const pickPop = (k) => { setPop(k); setPopState(k); if (theme !== 'light') pick('light') }
  const [name, setName] = useState(profile?.display_name ?? '')
  const [notify, setNotify] = useState(notifyOn)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  // แจ้งเตือนบนเครื่อง: iPhone ต้องเพิ่มแอปไปยังหน้าจอโฮมและเปิดจากไอคอนก่อน
  async function toggleNotify() {
    try {
      if (notify) { localStorage.setItem('notify', '0'); setNotify(false); return }
      if (!('Notification' in window)) { setErr('เบราว์เซอร์นี้ไม่รองรับการแจ้งเตือน (iPhone: เพิ่มแอปไปยังหน้าจอโฮมก่อน แล้วเปิดจากไอคอน)'); return }
      const perm = await Notification.requestPermission()
      if (perm !== 'granted') { setErr('ไม่ได้รับอนุญาตให้แจ้งเตือน เปิดได้ที่การตั้งค่าของเครื่อง'); return }
      localStorage.setItem('notify', '1'); localStorage.removeItem('notified'); setNotify(true); setErr('')
    } catch (e) { setErr(String(e.message || e)) }
  }

  return (
    <>
      <TopBar title="ตั้งค่า" back />
      <section className="card" style={{ marginBottom: 12 }}>
        <h2>ธีม</h2>
        <div className="theme-seg" role="radiogroup" aria-label="เลือกธีม">
          <button type="button" role="radio" aria-checked={theme === 'light'} className={`theme-opt ${theme === 'light' ? 'on' : ''}`} onClick={() => pick('light')}>
            <i style={{ background: 'var(--pop)', border: '2px solid #111', boxShadow: '3px 3px 0 #111' }} />
            <b>Neo Pop</b><div className="sub">สว่าง · ขอบดำ สีสด</div>
          </button>
          <button type="button" role="radio" aria-checked={theme === 'dark'} className={`theme-opt ${theme === 'dark' ? 'on' : ''}`} onClick={() => pick('dark')}>
            <i style={{ background: 'radial-gradient(60% 80% at 100% 0%, #ec4899aa, transparent 60%), radial-gradient(70% 90% at 0% 100%, #22d3ee99, transparent 60%), linear-gradient(135deg, #8b5cf6, #312e81)' }} />
            <b>Aurora</b><div className="sub">มืด · ม่วงน้ำเงิน</div>
          </button>
        </div>
        <h2 style={{ marginTop: 18 }}>สีหลัก (Neo Pop)</h2>
        <div className="pop-swatches" role="radiogroup" aria-label="เลือกสีหลัก">
          {POP_COLORS.map((p) => (
            <button key={p.key} type="button" role="radio" aria-checked={pop === p.key} aria-label={p.label} title={p.label}
              className={pop === p.key ? 'on' : ''} style={{ background: p.color }} onClick={() => pickPop(p.key)} />
          ))}
        </div>
        <p className="sub" style={{ marginBottom: 0 }}>ธีมและสีตั้งแยกจากแอปเงินของฉัน (เก็บในเครื่องนี้)</p>
      </section>

      <form className="card" onSubmit={async (e) => { e.preventDefault(); const e2 = await updateProfile({ display_name: name.trim() }); setErr(e2); setMsg(e2 ? '' : 'บันทึกแล้ว') }}>
        <h2>ชื่อที่ให้เรียก</h2>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn dark block" style={{ marginTop: 10 }}>บันทึก</button>
        <p className="sub" style={{ marginBottom: 0 }}>ใช้ร่วมกับแอปเงินของฉัน</p>
        {msg && <div className="ok">{msg}</div>}
      </form>

      <div className="card section">
        <div className="row between"><h2 style={{ margin: 0 }}>แจ้งเตือนบนเครื่อง</h2>
          <label className="switch"><input type="checkbox" checked={notify} onChange={toggleNotify} aria-label="เปิด/ปิดแจ้งเตือน" /><span /></label></div>
        <p className="sub" style={{ marginBottom: 0 }}>เด้งเตือนตามเวลาของแจ้งเตือนประจำวัน + สรุปรายการที่ยังไม่ได้ทำวันละครั้ง · ทำงานขณะเปิดแอปอยู่ (ยังไม่ใช่ push ตอนปิดแอป) · iPhone ต้องเพิ่มแอปไปยังหน้าจอโฮมก่อน</p>
      </div>

      <div className="card section">
        <h2>บัญชี</h2>
        <div className="sub">{session?.user?.email}</div>
        <a className="btn ghost block" style={{ marginTop: 10 }} href={MONEY_APP_URL}>เปิดแอปเงินของฉัน</a>
        <button className="btn danger block" style={{ marginTop: 10 }} onClick={signOut}>ออกจากระบบ</button>
      </div>
      {err && <div className="err">{err}</div>}
    </>
  )
}
