import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useApp } from '../lib/store'

// หน้านี้แสดงเมื่อผู้ใช้กดลิงก์ "ลืมรหัสผ่าน" จากอีเมล — Supabase จะสร้าง session ชั่วคราว
// ให้อัตโนมัติ (เห็นได้จาก event PASSWORD_RECOVERY ใน store.jsx) จากนั้นหน้านี้แค่รับรหัสผ่านใหม่
export default function ResetPassword() {
  const { clearRecovery, signOut } = useApp()
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [done, setDone] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setErr('')
    const { error } = await supabase.auth.updateUser({ password })
    if (error) setErr(error.message)
    else setDone(true)
    setBusy(false)
  }

  if (done) {
    return (
      <div className="app bare">
        <div className="card" style={{ marginTop: 64, textAlign: 'center' }}>
          <h1>ตั้งรหัสผ่านใหม่แล้ว</h1>
          <p className="sub">เข้าสู่ระบบด้วยรหัสผ่านใหม่ได้เลย</p>
          <button
            className="btn primary block"
            style={{ marginTop: 12 }}
            onClick={async () => { await signOut(); clearRecovery() }}
          >
            ไปหน้าเข้าสู่ระบบ
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="app bare">
      <div style={{ paddingTop: 48, textAlign: 'center' }}>
        <div className="logo"><b>฿</b></div>
        <h1>ตั้งรหัสผ่านใหม่</h1>
        <p className="sub">กรอกรหัสผ่านใหม่ที่ต้องการใช้เข้าสู่ระบบ</p>
      </div>
      <form className="card" style={{ marginTop: 24 }} onSubmit={submit}>
        <label className="field"><span>รหัสผ่านใหม่ (อย่างน้อย 6 ตัว)</span>
          <input
            className="input" type="password" required minLength={6}
            value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password"
          />
        </label>
        {err && <div className="err" role="alert">{err}</div>}
        <button className="btn primary block" style={{ marginTop: 16 }} disabled={busy}>
          {busy ? 'กำลังบันทึก…' : 'บันทึกรหัสผ่านใหม่'}
        </button>
      </form>
    </div>
  )
}
