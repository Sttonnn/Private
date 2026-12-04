-- =====================================================================
--  แอป "ชีวิตของฉัน" — ใช้ Supabase โปรเจกต์เดียวกับ money-app (ล็อกอินบัญชีเดียวกัน) แต่แยกตารางขึ้นต้นด้วย life_
--  ทุกตารางเปิด RLS: เจ้าของเห็น/แก้ได้เฉพาะแถวตัวเอง (auth.uid() = user_id)
-- =====================================================================

-- 1) เป้าหมายประจำปี
create table if not exists public.life_goals (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  year        int not null default extract(year from now())::int,
  title       text not null check (char_length(title) between 1 and 120),
  area        text not null default 'other' check (area in ('health', 'money', 'career', 'learning', 'family', 'travel', 'mind', 'other')),
  target      numeric(14,2),                 -- เป้าหมายแบบตัวเลข (ไม่บังคับ) เช่น วิ่ง 500 กม.
  current     numeric(14,2) not null default 0,
  unit        text not null default '' check (char_length(unit) <= 20),
  steps       jsonb not null default '[]',   -- ขั้นตอนย่อย [{ "text": "...", "done": false }]
  due_date    date,
  done        boolean not null default false,
  note        text not null default '' check (char_length(note) <= 1000),
  created_at  timestamptz not null default now()
);

-- 2) แจ้งเตือนประจำวัน + บันทึกว่าวันไหนทำแล้ว
create table if not exists public.life_reminders (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  title       text not null check (char_length(title) between 1 and 120),
  time        text not null default '08:00' check (time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  days        int[] not null default '{0,1,2,3,4,5,6}',  -- 0 = อาทิตย์ … 6 = เสาร์
  icon        text not null default 'i:other',
  note        text not null default '' check (char_length(note) <= 500),
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);
create table if not exists public.life_reminder_logs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  reminder_id uuid not null references public.life_reminders (id) on delete cascade,
  day         date not null,
  created_at  timestamptz not null default now(),
  unique (reminder_id, day)
);

-- 3) แผน/วันหยุด + ไฟล์เอกสาร
create table if not exists public.life_plans (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  title       text not null check (char_length(title) between 1 and 120),
  kind        text not null default 'holiday' check (kind in ('holiday', 'travel', 'event', 'work', 'other')),
  start_date  date,
  end_date    date,
  place       text not null default '' check (char_length(place) <= 120),
  budget      numeric(14,2),
  note        text not null default '' check (char_length(note) <= 4000),
  links       jsonb not null default '[]',   -- [{ "label": "...", "url": "https://..." }]
  checklist   jsonb not null default '[]',   -- [{ "text": "...", "done": false }]
  created_at  timestamptz not null default now()
);
create table if not exists public.life_plan_files (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  plan_id     uuid not null references public.life_plans (id) on delete cascade,
  name        text not null,
  path        text not null,                 -- ตำแหน่งไฟล์ใน storage bucket life-docs: <user_id>/<plan_id>/<ไฟล์>
  size        bigint,
  mime        text,
  created_at  timestamptz not null default now()
);

-- 4) แพลนทั้งปี: โน้ต/ไฮไลต์รายวัน + วันหยุด (แบบปฏิทินทั้งปีที่ผู้ใช้วาดเองใน GoodNotes)
create table if not exists public.life_day_notes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  day         date not null,
  text        text not null default '' check (char_length(text) <= 80),
  color       text not null default 'yellow' check (color in ('yellow', 'green', 'pink', 'blue', 'purple', 'orange')),
  holiday     boolean not null default false,   -- true = วันหยุด (บริษัท/นักขัตฤกษ์)
  created_at  timestamptz not null default now()
);

-- 5) ส่วนเพิ่ม ธ.ค. 2569 (เขียนแบบรันซ้ำได้ ถ้าเคยรันไฟล์นี้ไปแล้ว รันทั้งไฟล์ใหม่อีกครั้งได้เลย)
-- 5.1 เป้าหมาย: ค่าเริ่มต้นต้นปี (ไว้คิดแผนรายเดือน) + ผูกกับข้อมูลจากแอปเงิน
alter table public.life_goals add column if not exists start_value numeric(14,2) not null default 0;
alter table public.life_goals add column if not exists link text check (link in ('money_saving', 'money_pf'));
-- ประวัติความคืบหน้ารายเดือน (1 แถวต่อเป้าหมายต่อเดือน) ไว้เทียบ "ตามแผน / ช้ากว่าแผน"
create table if not exists public.life_goal_checkins (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  goal_id     uuid not null references public.life_goals (id) on delete cascade,
  month       text not null check (month ~ '^[0-9]{4}-[0-9]{2}$'),
  value       numeric(14,2) not null default 0,
  created_at  timestamptz not null default now(),
  unique (goal_id, month)
);

-- 5.2 วันสำคัญที่วนทุกปี (วันเกิด ครบรอบ ต่อภาษี/ประกัน/พาสปอร์ต)
create table if not exists public.life_anniversaries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  title       text not null check (char_length(title) between 1 and 120),
  date        date not null,                   -- วันที่ครั้งแรก/ปีเกิด (ใช้แค่วัน-เดือนในการวนรอบ ปีไว้คำนวณ "ครบกี่ปี")
  kind        text not null default 'birthday' check (kind in ('birthday', 'anniversary', 'renewal', 'other')),
  remind_days int not null default 7 check (remind_days between 0 and 90),
  note        text not null default '' check (char_length(note) <= 500),
  created_at  timestamptz not null default now()
);

-- 5.3 วันลา: ติดกับโน้ตรายวันในแพลนทั้งปี + โควตาวันลาต่อปี
alter table public.life_day_notes add column if not exists leave text check (leave in ('vacation', 'sick', 'personal'));
alter table public.life_day_notes add column if not exists half boolean not null default false;
create table if not exists public.life_leave_quota (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  year        int not null,
  kind        text not null check (kind in ('vacation', 'sick', 'personal')),
  days        numeric(5,1) not null default 0,
  unique (user_id, year, kind)
);

-- 5.4 แจ้งเตือนตอนปิดแอป (Web Push): อุปกรณ์ที่สมัครรับ + บันทึกที่ส่งแล้ว (กันส่งซ้ำ)
create table if not exists public.life_push_subs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  endpoint    text not null unique,
  p256dh      text not null,
  auth        text not null,
  user_agent  text not null default '',
  created_at  timestamptz not null default now()
);
create table if not exists public.life_push_sent (
  key         text primary key,                -- เช่น r:<reminder_id>:<วันที่>
  created_at  timestamptz not null default now()
);
alter table public.life_push_sent enable row level security;   -- ไม่มี policy = แอปอ่าน/เขียนไม่ได้ ใช้ได้เฉพาะ Edge Function (service role)

-- 5.5 หน้าแรกแบบ A+B: "3 เรื่องสำคัญวันนี้" + "โฟกัสสัปดาห์นี้" (scope week ใช้ day = วันจันทร์ของสัปดาห์) และสรุปวันตอนกลางคืน
create table if not exists public.life_tasks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  scope       text not null default 'day' check (scope in ('day', 'week')),
  day         date not null,
  text        text not null check (char_length(text) between 1 and 120),
  done        boolean not null default false,
  created_at  timestamptz not null default now()
);
create table if not exists public.life_journal (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  day         date not null,
  summary     text not null default '' check (char_length(summary) <= 300),
  gratitude   text not null default '' check (char_length(gratitude) <= 200),
  created_at  timestamptz not null default now(),
  unique (user_id, day)
);

-- 5.6 สัตว์เลี้ยง (ผู้ใช้ขอ ธ.ค. 2569): ข้อมูลน้อง + บันทึกวัคซีน/หาหมอ/ยา/อาบน้ำ/น้ำหนัก พร้อมวันนัดครั้งถัดไป
create table if not exists public.life_pets (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  name        text not null check (char_length(name) between 1 and 60),
  kind        text not null default 'dog' check (kind in ('dog', 'cat', 'rabbit', 'bird', 'fish', 'hamster', 'other')),
  breed       text not null default '' check (char_length(breed) <= 60),
  sex         text check (sex in ('m', 'f')),
  birth_date  date,
  note        text not null default '' check (char_length(note) <= 1000),
  created_at  timestamptz not null default now()
);
-- รูปน้อง (เก็บใน bucket life-docs: <user_id>/pets/<pet_id>-<เวลา>.jpg)
alter table public.life_pets add column if not exists photo_path text;
create table if not exists public.life_pet_logs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  pet_id      uuid not null references public.life_pets (id) on delete cascade,
  kind        text not null default 'vet' check (kind in ('vaccine', 'vet', 'med', 'groom', 'weight', 'food', 'other')),
  title       text not null default '' check (char_length(title) <= 120),
  day         date not null default current_date,
  next_due    date,                            -- นัดครั้งถัดไป (วัคซีนปีหน้า, ถ่ายพยาธิอีก 3 เดือน ฯลฯ)
  value       numeric(8,2),                    -- น้ำหนัก (กก.) เมื่อ kind = weight
  cost        numeric(12,2),
  note        text not null default '' check (char_length(note) <= 1000),
  created_at  timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['life_goals', 'life_reminders', 'life_reminder_logs', 'life_plans', 'life_plan_files', 'life_day_notes', 'life_goal_checkins', 'life_anniversaries', 'life_leave_quota', 'life_push_subs', 'life_tasks', 'life_journal', 'life_pets', 'life_pet_logs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "%1$s: owner" on public.%1$I', t);
    execute format('create policy "%1$s: owner" on public.%1$I for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
  end loop;
end $$;
create index if not exists life_goals_user_year_idx on public.life_goals (user_id, year);
create index if not exists life_logs_user_day_idx on public.life_reminder_logs (user_id, day);
create index if not exists life_plan_files_plan_idx on public.life_plan_files (plan_id);
create index if not exists life_pet_logs_pet_idx on public.life_pet_logs (pet_id, day);
create index if not exists life_tasks_user_day_idx on public.life_tasks (user_id, day);
create index if not exists life_day_notes_user_day_idx on public.life_day_notes (user_id, day);

-- ที่เก็บไฟล์ส่วนตัว (ไม่สาธารณะ): แต่ละคนเข้าถึงได้เฉพาะโฟลเดอร์ที่ขึ้นต้นด้วย user id ของตัวเอง
insert into storage.buckets (id, name, public, file_size_limit)
values ('life-docs', 'life-docs', false, 20971520)   -- ไฟล์ละไม่เกิน 20 MB
on conflict (id) do nothing;
drop policy if exists "life-docs: owner read" on storage.objects;
drop policy if exists "life-docs: owner write" on storage.objects;
drop policy if exists "life-docs: owner update" on storage.objects;
drop policy if exists "life-docs: owner delete" on storage.objects;
create policy "life-docs: owner read" on storage.objects for select to authenticated
  using (bucket_id = 'life-docs' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "life-docs: owner write" on storage.objects for insert to authenticated
  with check (bucket_id = 'life-docs' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "life-docs: owner update" on storage.objects for update to authenticated
  using (bucket_id = 'life-docs' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "life-docs: owner delete" on storage.objects for delete to authenticated
  using (bucket_id = 'life-docs' and (storage.foldername(name))[1] = (select auth.uid())::text);
