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

## แพลนทั้งปี (/year — Year.jsx) เพิ่ม ธ.ค. 2569
- ผู้ใช้ขอ "วางแพลนทั้งปีที่เห็นวันทั้งปี" ตามภาพปฏิทิน Plan Y2026 ที่วาดเองใน GoodNotes และสั่ง "ออกแบบตามรูปที่ส่ง" → กระดาษขาว 12 คอลัมน์เดือน × วันที่ 1–31 แต่ละช่องมีตัวย่อวัน, เสาร์-อาทิตย์และวันหยุดเป็นแถบม่วงอ่อนสีเดียวกัน (ข้อความวันหยุดสีแดง), แผนจาก life_plans เป็นกรอบสีต่อเนื่อง (เหลือง/ชมพู/เขียว ตามประเภท) — อย่าเปลี่ยนเป็นสไตล์กระจกโดยไม่ถาม
- ตาราง `life_day_notes` (day, text ≤80, color, holiday) อยู่ในไฟล์ migration ตั้งต้น — ถ้าผู้ใช้รัน SQL ไปก่อนเพิ่มตารางนี้ ต้องรันส่วน life_day_notes เพิ่ม
- ปุ่ม "เติมวันหยุด" ใช้ `HOLIDAYS` ใน `src/lib/holidays.js` (2569: ม.ค.–ส.ค. ตามประกาศบริษัท PCG ของผู้ใช้, ก.ย.–ธ.ค. เติมจากวันหยุดราชการ — รอผู้ใช้ยืนยัน)
- แตะวัน → แผ่นล่าง: แก้/ลบโน้ต, เลือกสีไฮไลต์, ติ๊กวันหยุด, "ถึงวันที่" ลงหลายวันเป็นแถบสี

## ฟีเจอร์ชุด ธ.ค. 2569 (ผู้ใช้เลือก "ทำข้อ 1,2,3,5,6,7")
1. **Streak/ความสม่ำเสมอ** (`streakOf`, `rateOf`, `consistencyGrid` ใน life.js): 🔥 วันต่อเนื่องในหน้าวันนี้/แจ้งเตือน, แตะแจ้งเตือนเพื่อดูตาราง 17 สัปดาห์ — วันนี้ที่ยังไม่ทำไม่ตัด streak, นับเฉพาะวันที่ตั้งเตือนและหลัง created_at · store โหลด logs ย้อนหลัง 400 วัน
2. **แผนรายเดือน/ไตรมาส** (`planAt`, `goalPace`): เส้นตรงจาก `life_goals.start_value` (ค่าต้นปี) ถึงเป้าภายในเดือนของ due_date (ไม่มี = ธ.ค.), ป้าย "ตามแผน/ช้ากว่าแผน" (คลาด ≤3% ถือว่าตามแผน) + "ต้องได้อีกเดือนละ", ประวัติจริงจาก `life_goal_checkins` (บันทึกทุกครั้งที่กด + เพิ่ม) · % ความคืบหน้าเมื่อมี start_value = (ปัจจุบัน−ต้นปี)/(เป้า−ต้นปี) · ขั้นตอนย่อยกำหนดเดือนได้ (`steps[].month`) เลยเดือนแล้วขึ้น "เลยกำหนด"
3. **ผูกแอปเงิน** (`life_goals.link` = money_saving | money_pf): อ่านตาราง accounts / account_balances / net_worth_snapshots ของแอปเงินตรง ๆ (ฐานข้อมูลเดียวกัน RLS เดียวกัน) — เงินออม = บัญชีทรัพย์สินที่ include_in_total ยกเว้น provident
5. **วันสำคัญ** (`/dates`, ตาราง `life_anniversaries`): วนทุกปี, เตือนล่วงหน้า remind_days, การ์ดในหน้าวันนี้ และโชว์ในแพลนทั้งปี
6. **วันลา**: `life_day_notes.leave` (vacation/sick/personal) + `half`, โควตา `life_leave_quota` — การ์ดสรุปเหนือแพลนทั้งปี, ลงวันลาจากแผ่นล่างตอนแตะวัน
7. **แจ้งเตือนตอนปิดแอป (Web Push)**: `public/push-sw.js` (importScripts ใน vite.config), `src/lib/push.js` (VAPID public key), ตาราง `life_push_subs`/`life_push_sent`, Edge Function `supabase/functions/life-push` (verify_jwt=false, secret `VAPID_PRIVATE_KEY`) ที่ pg_cron เรียกทุก 5 นาที (`migrations/20261203000000_life_push_cron.sql`) — กันส่งซ้ำด้วยคีย์ใน life_push_sent จึงไม่ต้องมีรหัสลับตอนเรียก, เวลาเป็นเวลาไทย · เครื่องที่เปิด push แล้วจะไม่ตั้งเวลาแจ้งเตือนในแอปซ้ำ (`pushOnHere`) · iPhone ต้องเพิ่มไปหน้าจอโฮมก่อน · **private key ไม่อยู่ใน repo** (ถ้าหาย สร้างคู่ใหม่ด้วย `npx web-push generate-vapid-keys` แล้วแก้ public key ทั้งใน push.js และ index.ts)
