-- แจ้งเตือนตอนปิดแอป: ให้ฐานข้อมูลเรียก Edge Function "life-push" ทุก 5 นาที
-- (ต้อง deploy ฟังก์ชัน supabase/functions/life-push ก่อน + ตั้ง secret VAPID_PRIVATE_KEY)
-- ฟังก์ชันส่งเฉพาะแจ้งเตือนที่ถึงเวลาจริง และกันส่งซ้ำด้วยตาราง life_push_sent จึงไม่ต้องมีรหัสลับในการเรียก
create extension if not exists pg_net;
create extension if not exists pg_cron;
select cron.unschedule('life-push') where exists (select 1 from cron.job where jobname = 'life-push');
select cron.schedule('life-push', '*/5 * * * *', $$
  select net.http_post(
    url := 'https://icwjruoshhpwgnqsbggg.supabase.co/functions/v1/life-push',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body := '{}'::jsonb
  )
$$);
