import { useState } from 'react'
import { useApp } from '../lib/store'
import { MONEY_APP_URL, TopBar } from '../components/ui'
import { getTheme, setTheme } from '../lib/theme'
import { notifyOn } from '../lib/notify'
import { disablePush, enablePush, isIOS, isStandalone, pushOnHere } from '../lib/push'

export default function Settings() {
  const { profile, updateProfile, signOut, session, pushSubs, savePushSub, deletePushSub } = useApp()
  const [push, setPush] = useState(pushOnHere)
  const [busy, setBusy] = useState(false)
  const [theme, setThemeState] = useState(getTheme())
  const pick = (t) => { setTheme(t); setThemeState(t) }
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
          <button type="button" role="radio" aria-checked={theme === 'pastel'} className={`theme-opt ${theme === 'pastel' ? 'on' : ''}`} onClick={() => pick('pastel')}>
            <i style={{ background: 'conic-gradient(#c7d2fe 0 25%, #fde68a 0 50%, #bbf7d0 0 75%, #fbcfe8 0), #fff7ed' }} />
            <b>Pastel</b><div className="sub">สว่าง · การ์ดสีพาสเทล</div>
          </button>
          <button type="button" role="radio" aria-checked={theme === 'dark'} className={`theme-opt ${theme === 'dark' ? 'on' : ''}`} onClick={() => pick('dark')}>
            <i style={{ background: 'radial-gradient(70% 90% at 100% 0%, #6366f1aa, transparent 60%), radial-gradient(70% 90% at 0% 100%, #ec489988, transparent 60%), #0b1026' }} />
            <b>Night Glass</b><div className="sub">มืด · กรมท่า ม่วง</div>
          </button>
        </div>
        <p className="sub" style={{ marginBottom: 0 }}>ธีมของแอปนี้แยกจากแอปเงินของฉัน</p>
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
        <p className="sub" style={{ marginBottom: 0 }}>เด้งเตือนตามเวลาของแจ้งเตือนประจำวัน + สรุปรายการที่ยังไม่ได้ทำวันละครั้ง · ทำงานขณะเปิดแอปอยู่ · ถ้าเปิด "แจ้งเตือนแม้ปิดแอป" ด้านล่างแล้ว ไม่ต้องเปิดอันนี้</p>
      </div>

      <div className="card section">
        <div className="row between"><h2 style={{ margin: 0 }}>แจ้งเตือนแม้ปิดแอป</h2>
          <label className="switch"><input type="checkbox" checked={push} disabled={busy} aria-label="เปิด/ปิดแจ้งเตือนตอนปิดแอป" onChange={async () => {
            setBusy(true)
            const e2 = push ? await disablePush(deletePushSub) : await enablePush(savePushSub)
            setBusy(false); setErr(e2)
            if (!e2) { setPush(!push); setMsg(push ? '' : 'เปิดแล้ว เครื่องนี้จะได้รับแจ้งเตือนแม้ปิดแอป') }
          }} /><span /></label></div>
        <p className="sub" style={{ marginBottom: 0 }}>เซิร์ฟเวอร์ส่งให้ตามเวลา: แจ้งเตือนประจำวันที่ยังไม่ได้ติ๊ก, วันสำคัญล่วงหน้า, แผนที่เริ่มพรุ่งนี้ (8 โมงเช้า) · เปิดแยกทีละเครื่อง{pushSubs.length ? ` · ตอนนี้รับอยู่ ${pushSubs.length} เครื่อง` : ''}</p>
        {isIOS() && !isStandalone() && <div className="note" style={{ marginTop: 8 }}>iPhone/iPad: กดปุ่มแชร์ → "เพิ่มไปยังหน้าจอโฮม" แล้วเปิดแอปจากไอคอนก่อน จึงจะเปิดสวิตช์นี้ได้</div>}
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
