import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Login() {
  const [mode, setMode] = useState('in') // in | up | forgot
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [info, setInfo] = useState('')

  function go(next) {
    setMode(next); setErr(''); setInfo('')
  }

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setErr(''); setInfo('')
    if (mode === 'forgot') {
      // Supabase ส่งอีเมลลิงก์ไปเอง (ใช้เทมเพลต "Reset Password" ที่เปิดอยู่แล้วโดยดีฟอลต์)
      // redirectTo ต้องอยู่ในรายการ Redirect URLs ของโปรเจกต์ (Authentication → URL Configuration)
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
      if (error) setErr(error.message)
      else setInfo('ส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปที่อีเมลแล้ว')
    } else if (mode === 'in') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setErr(error.message === 'Invalid login credentials' ? 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' : error.message)
    } else {
      const { data, error } = await supabase.auth.signUp({
        email, password,
        options: { data: { display_name: name || email.split('@')[0] }, emailRedirectTo: window.location.origin },
      })
      if (error) setErr(error.message)
      else if (!data.session) setInfo('สมัครแล้ว! เปิดอีเมลเพื่อกดลิงก์ยืนยัน แล้วกลับมาเข้าสู่ระบบ')
    }
    setBusy(false)
  }

  async function oauth(provider) {
    setErr('')
    // ต้องเปิดใช้ provider นี้ใน Supabase Dashboard → Authentication → Providers ก่อน ไม่งั้นจะได้ error กลับมา
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.origin } })
    if (error) setErr(error.message)
  }

  return (
    <div className="auth">
      <div className="auth-art" aria-hidden="true">
        <div className="brand"><span className="brand-mark">✦</span><span><b>ชีวิตของฉัน</b><small>PERSONAL LIFE</small></span></div>
        <div>
          <div className="auth-quote">เป้าหมาย แผน<br />และวันสำคัญ ครบในที่เดียว</div>
          <p>ตั้งเป้าหมายประจำปี เตือนสิ่งที่ต้องทำทุกวัน และเก็บเอกสารวันหยุด/แผนเที่ยวไว้เปิดได้ทุกที่</p>
        </div>
        <small>© ชีวิตของฉัน</small>
      </div>
    <div className="app bare auth-form">
      <div style={{ paddingTop: 48, textAlign: 'center' }}>
        <div className="logo"><b>✦</b></div>
        <h1>ชีวิตของฉัน</h1>
        <p className="sub">ใช้บัญชีเดียวกับแอป "เงินของฉัน" ได้เลย</p>
      </div>
      <form className="card" style={{ marginTop: 24 }} onSubmit={submit}>
        {mode !== 'forgot' ? (
          <div className="seg">
            <button type="button" className={mode === 'in' ? 'on' : ''} onClick={() => go('in')}>เข้าสู่ระบบ</button>
            <button type="button" className={mode === 'up' ? 'on' : ''} onClick={() => go('up')}>สมัครสมาชิก</button>
          </div>
        ) : (
          <h2>ลืมรหัสผ่าน</h2>
        )}

        {mode === 'up' && (
          <label className="field"><span>ชื่อที่ให้เรียก</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="เช่น Suppanut" autoComplete="name" />
          </label>
        )}

        <label className="field"><span>อีเมล</span>
          <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </label>

        {mode !== 'forgot' && (
          <label className="field"><span>รหัสผ่าน (อย่างน้อย 6 ตัว)</span>
            <input className="input" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'in' ? 'current-password' : 'new-password'} />
          </label>
        )}

        {mode === 'in' && (
          <div style={{ textAlign: 'right', marginTop: 6 }}>
            <button type="button" className="link" style={{ fontSize: 14 }} onClick={() => go('forgot')}>ลืมรหัสผ่าน?</button>
          </div>
        )}

        {err && <div className="err" role="alert">{err}</div>}
        {info && <div className="ok">{info}</div>}

        <button className="btn primary block" style={{ marginTop: 16 }} disabled={busy}>
          {busy ? 'กำลังดำเนินการ…' : mode === 'in' ? 'เข้าสู่ระบบ' : mode === 'up' ? 'สร้างบัญชี' : 'ส่งลิงก์รีเซ็ตรหัสผ่าน'}
        </button>

        {mode === 'forgot' && (
          <button type="button" className="link block" style={{ marginTop: 10, textAlign: 'center', width: '100%' }} onClick={() => go('in')}>
            กลับไปเข้าสู่ระบบ
          </button>
        )}

        {mode !== 'forgot' && (
          <>
            <div className="or"><span />หรือ<span /></div>
            <div className="row">
              <button type="button" className="btn outline grow" onClick={() => oauth('google')}>Google</button>
              <button type="button" className="btn outline grow" onClick={() => oauth('apple')}>Apple</button>
            </div>
          </>
        )}
      </form>
    </div>
    </div>
  )
}
