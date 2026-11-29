import { createClient } from '@supabase/supabase-js'

// ค่าเริ่มต้นของโปรเจกต์ money-app — เป็นค่าสาธารณะ (URL + publishable key) ที่ต้องอยู่ในเบราว์เซอร์อยู่แล้ว
// ความปลอดภัยของข้อมูลคุมด้วย RLS ในฐานข้อมูล ไม่ใช่การซ่อนคีย์นี้
// ห้ามใส่ secret key / service_role ในไฟล์นี้เด็ดขาด
// ถ้าตั้ง VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY ใน .env.local หรือบน Vercel ค่านั้นจะถูกใช้แทน
const DEFAULT_URL = 'https://icwjruoshhpwgnqsbggg.supabase.co'
const DEFAULT_KEY = 'sb_publishable_J9wm48OfaVWCi9D9gAPy8g_F498flxu'

const url = import.meta.env.VITE_SUPABASE_URL || DEFAULT_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || DEFAULT_KEY

// ถ้ายังไม่ได้ตั้งค่า .env ให้แอปแสดงหน้าแนะนำแทนการพัง
export const configured = Boolean(url && key)
export const supabase = configured ? createClient(url, key) : null
