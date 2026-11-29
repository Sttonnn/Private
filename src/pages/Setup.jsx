import { useState } from 'react'
import { useApp } from '../lib/store'
import sql from '../../supabase/migrations/20261129000000_life_init.sql?raw'

// ยังไม่ได้สร้างตารางในฐานข้อมูล → แสดงคำสั่ง SQL ให้คัดลอกไปรันครั้งเดียว
export default function Setup() {
  const { refresh, signOut } = useApp()
  const [copied, setCopied] = useState(false)
  return (
    <div className="app bare" style={{ maxWidth: 720 }}>
      <h1>ตั้งค่าครั้งแรก</h1>
      <p className="sub">แอปนี้ใช้ฐานข้อมูลเดียวกับ "เงินของฉัน" แต่ต้องสร้างตารางของแอปนี้ก่อน 1 ครั้ง</p>
      <ol className="setup-steps">
        <li>เปิด <a className="link" href="https://supabase.com/dashboard/project/icwjruoshhpwgnqsbggg/sql/new" target="_blank" rel="noreferrer">Supabase → SQL Editor</a> (โปรเจกต์ money-app)</li>
        <li>กดปุ่มคัดลอกด้านล่าง แล้ววางในช่อง SQL → กด <b>Run</b></li>
        <li>กลับมากด "ตรวจอีกครั้ง"</li>
      </ol>
      <button className="btn primary block" onClick={async () => { try { await navigator.clipboard.writeText(sql); setCopied(true) } catch { setCopied(false) } }}>{copied ? 'คัดลอกแล้ว ✓' : 'คัดลอกคำสั่ง SQL'}</button>
      <button className="btn ghost block" style={{ marginTop: 8 }} onClick={refresh}>ตรวจอีกครั้ง</button>
      <pre className="sql" style={{ marginTop: 12, maxHeight: 320 }}>{sql}</pre>
      <button className="btn danger sm" onClick={signOut}>ออกจากระบบ</button>
    </div>
  )
}
