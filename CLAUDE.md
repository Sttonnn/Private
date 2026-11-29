# ชีวิตของฉัน (life-app)

แอปข้อมูลส่วนตัวภาษาไทย แยกจากแอปการเงิน "เงินของฉัน" (repo `Suppa-X/money-app`) แต่ **ใช้ Supabase โปรเจกต์เดียวกัน** (`icwjruoshhpwgnqsbggg`) จึงล็อกอินบัญชีเดียวกันได้ ตารางของแอปนี้ขึ้นต้นด้วย `life_` เจ้าของ: Suppanut — ผู้ใช้สื่อสารภาษาไทย เรียกผู้ใช้ว่า "นายท่าน" คอมเมนต์ในโค้ดเขียนภาษาไทย

## ฟีเจอร์ (ผู้ใช้ขอ 29 พ.ย. 2569)
1. **เป้าหมายประจำปี** (`/goals`) — เลือกปี, จัดกลุ่มตามด้านชีวิต (`AREAS` ใน `src/lib/life.js`), ความคืบหน้าแบบตัวเลข (current/target) หรือขั้นตอนย่อย (`steps` jsonb), ติ๊กสำเร็จ
2. **แจ้งเตือนประจำวัน** (`/reminders`) — เวลา + วันในสัปดาห์, ติ๊กทำแล้วรายวัน (`life_reminder_logs`), จุดสถิติ 7 วัน · แจ้งเตือนบนเครื่องผ่าน `src/lib/notify.js` (setTimeout ขณะเปิดแอป + สรุปรายการที่เลยเวลาวันละครั้ง) — **ยังไม่ใช่ push ตอนปิดแอป** (ต้องมี Web Push + เซิร์ฟเวอร์ถ้าจะทำ)
3. **วันหยุด & แผน** (`/plans`, `/plan?id=`) — ข้อมูลทริป, **อัปโหลดไฟล์จริง** เข้า Storage bucket ส่วนตัว `life-docs` (โฟลเดอร์ `<user_id>/<plan_id>/`, เปิดผ่าน signed URL 10 นาที, ไฟล์ละ ≤ 20 MB) + **ลิงก์** (`links` jsonb) + เช็กลิสต์ + โน้ต
- หน้าแรก "วันนี้" (`/`): บัตรสรุป (ทำแล้ววันนี้ + % เป้าหมายปี), รายการต้องทำวันนี้, แผนที่ใกล้ถึง, วงแหวนเป้าหมาย · ปุ่ม + (`/new`) เลือกเพิ่ม 3 อย่าง

## โครงสร้าง
- คัดลอกพื้นฐานมาจาก money-app: `app.css` (ธีม Neo Pop/Aurora + สีหลัก 7 สี, โหมดกระชับ), `router.jsx`, `theme.js`, `format.js` (มี `commas`), `catIcons.js` (ไอคอน Pop Blueprint), Login/ResetPassword, กันจอขาว + อัปเดตอัตโนมัติใน index.html/main.jsx/vite.config.js — **ถ้าแก้ส่วนร่วมเหล่านี้ใน money-app ให้พิจารณาคัดลอกมาด้วย**
- `src/lib/store.jsx` — AppProvider: โหลด `life_*` ทั้งหมด, ถ้ายังไม่มีตาราง (`ready=false`) แสดงหน้า `Setup.jsx` ที่ให้คัดลอก SQL จากไฟล์ migration (`?raw`)
- `src/lib/life.js` — ฟังก์ชันคำนวณล้วน (ความคืบหน้าเป้าหมาย, แจ้งเตือนของวัน, สถานะแผน)

## ฐานข้อมูล
- `supabase/migrations/20261129000000_life_init.sql` — life_goals, life_reminders, life_reminder_logs, life_plans, life_plan_files + RLS owner + storage bucket `life-docs` พร้อม policy ตามโฟลเดอร์ user id — **ต้องให้ผู้ใช้รันเองใน SQL Editor** (เซสชัน Claude Code ไม่มีสิทธิ์เขียน Supabase)

## Deploy
- Vercel โปรเจกต์ใหม่ import จาก repo นี้ (ไม่ต้องตั้ง env — URL/publishable key อยู่ใน `src/lib/supabase.js`)
- ลิงก์ไปแอปเงิน: `MONEY_APP_URL` ใน `src/components/ui.jsx`
- เพิ่มโดเมน Vercel ของแอปนี้ใน Supabase → Authentication → URL Configuration → Redirect URLs (สำหรับลิงก์ลืมรหัสผ่าน)
