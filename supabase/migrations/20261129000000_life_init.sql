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

do $$
declare t text;
begin
  foreach t in array array['life_goals', 'life_reminders', 'life_reminder_logs', 'life_plans', 'life_plan_files', 'life_day_notes'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "%1$s: owner" on public.%1$I', t);
    execute format('create policy "%1$s: owner" on public.%1$I for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
  end loop;
end $$;
create index if not exists life_goals_user_year_idx on public.life_goals (user_id, year);
create index if not exists life_logs_user_day_idx on public.life_reminder_logs (user_id, day);
create index if not exists life_plan_files_plan_idx on public.life_plan_files (plan_id);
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
