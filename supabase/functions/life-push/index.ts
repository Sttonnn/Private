// Edge Function "life-push": ส่งแจ้งเตือนตอนแอปปิด (Web Push) ให้ผู้ใช้แอป "ชีวิตของฉัน"
// pg_cron เรียกทุก 5 นาที (ดู migrations/20261203000000_life_push_cron.sql) — deploy แบบ verify_jwt = false
// ส่ง: (1) แจ้งเตือนประจำวันที่ถึงเวลาและยังไม่ได้ติ๊ก (2) วันสำคัญล่วงหน้าตามที่ตั้ง + วันจริง (3) แผนที่เริ่มพรุ่งนี้ (4) 21:30 ชวนสรุปวัน (5) นัดสัตว์เลี้ยง
// กันส่งซ้ำด้วยตาราง life_push_sent (key ไม่ซ้ำ) จึงเรียกซ้ำกี่ครั้งก็ไม่ส่งเบิ้ล ไม่ต้องมีรหัสลับ
// secret ที่ต้องตั้ง: VAPID_PRIVATE_KEY (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY มีให้อัตโนมัติ)
import webpush from 'npm:web-push@3.6.7'
import { createClient } from 'npm:@supabase/supabase-js@2'

const VAPID_PUBLIC_KEY = 'BLYWir8esZyI3fhVNE8ue8CnsYNAIgvn6eUd9iA5FkKOxVOlOkoXTQY5yofOcdtdVP95HM7byEDRL724Whcik2A'
const TZ_OFFSET = 7 * 60 // เวลาไทย (ผู้ใช้ทั้งหมดอยู่ไทย)
const WINDOW = 10 // นาที: ส่งแจ้งเตือนที่ตั้งเวลาไว้ภายใน 10 นาทีที่ผ่านมา (cron ทุก 5 นาที + เผื่อช้า)

const pad = (n: number) => String(n).padStart(2, '0')
const isoOf = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000)

// วันถัดไปของวันสำคัญ (วนทุกปี, 29 ก.พ. ปีที่ไม่มีใช้ 28)
function nextOccur(date: string, today: string) {
  const [y0, mm, dd] = date.split('-').map(Number)
  const mk = (y: number) => `${y}-${pad(mm)}-${pad(Math.min(dd, new Date(Date.UTC(y, mm, 0)).getUTCDate()))}`
  let y = Number(today.slice(0, 4)), d = mk(y)
  if (d < today) { y++; d = mk(y) }
  return { date: d, days: daysBetween(today, d), years: y - y0 }
}

Deno.serve(async () => {
  const priv = Deno.env.get('VAPID_PRIVATE_KEY')
  if (!priv) return new Response('missing VAPID_PRIVATE_KEY', { status: 500 })
  webpush.setVapidDetails(Deno.env.get('VAPID_SUBJECT') || 'https://life-app-liard.vercel.app', VAPID_PUBLIC_KEY, priv)
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })

  const now = new Date(Date.now() + TZ_OFFSET * 60000)
  const today = isoOf(now), dow = now.getUTCDay(), nowMin = now.getUTCHours() * 60 + now.getUTCMinutes()
  const tomorrow = isoOf(new Date(now.getTime() + 86400000))

  const { data: subs } = await sb.from('life_push_subs').select('*')
  if (!subs?.length) return Response.json({ sent: 0 })
  const users = [...new Set(subs.map((s) => s.user_id))]
  const out: { user: string; key: string; title: string; body: string; url: string }[] = []

  // (1) แจ้งเตือนประจำวัน
  const [{ data: rems }, { data: logs }] = await Promise.all([
    sb.from('life_reminders').select('id, user_id, title, time, days, note').eq('active', true).in('user_id', users),
    sb.from('life_reminder_logs').select('reminder_id').eq('day', today).in('user_id', users),
  ])
  const done = new Set((logs || []).map((l) => l.reminder_id))
  for (const r of rems || []) {
    const [h, m] = r.time.split(':').map(Number), t = h * 60 + m
    if (!(r.days || []).includes(dow) || done.has(r.id) || t > nowMin || t <= nowMin - WINDOW) continue
    out.push({ user: r.user_id, key: `r:${r.id}:${today}`, title: `⏰ ${r.title}`, body: r.note || `ถึงเวลา ${r.time} แล้ว`, url: '/' })
  }

  // (4) 21:30 ชวนสรุปวัน (5) นัดสัตว์เลี้ยง (เฉพาะคนที่เคยเขียนสรุปวันแล้ว และวันนี้ยังไม่ได้เขียน)
  const J = 21 * 60 + 30
  if (J <= nowMin && J > nowMin - WINDOW) {
    const { data: js } = await sb.from('life_journal').select('user_id, day').in('user_id', users).gte('day', isoOf(new Date(now.getTime() - 30 * 86400000)))
    for (const u of new Set((js || []).map((j) => j.user_id))) {
      if ((js || []).some((j) => j.user_id === u && j.day === today)) continue
      out.push({ user: u, key: `j:${u}:${today}`, title: '🌙 สรุปวันนี้หน่อย', body: 'วันนี้เป็นยังไงบ้าง 1 บรรทัด + ขอบคุณ 1 เรื่อง', url: '/' })
    }
  }

  // (2)(3) ส่งช่วงเช้าเป็นต้นไป วันละครั้งต่อเรื่อง (08:00–21:59)
  if (nowMin >= 8 * 60 && nowMin < 22 * 60) {
    const { data: ann } = await sb.from('life_anniversaries').select('id, user_id, title, date, kind, remind_days').in('user_id', users)
    for (const a of ann || []) {
      const n = nextOccur(a.date, today)
      if (n.days !== 0 && n.days !== a.remind_days && !(n.days === 1 && a.remind_days > 1)) continue
      const yrs = a.kind !== 'renewal' && n.years > 0 ? ` (ครบ ${n.years} ปี)` : ''
      const when = n.days === 0 ? 'วันนี้' : n.days === 1 ? 'พรุ่งนี้' : `อีก ${n.days} วัน`
      out.push({ user: a.user_id, key: `a:${a.id}:${n.date}:${n.days}`, title: `${a.kind === 'birthday' ? '🎂' : a.kind === 'renewal' ? '📄' : '⭐'} ${when}: ${a.title}`, body: `${n.date}${yrs}`, url: '/dates' })
    }
    // (5) นัดสัตว์เลี้ยง: เตือนล่วงหน้า 3 วัน และวันนัด (ข้ามถ้ามีบันทึกประเภท+ชื่อเดียวกันหลังจากนั้นแล้ว)
    const in3 = isoOf(new Date(now.getTime() + 3 * 86400000))
    const [{ data: plogs }, { data: pets }] = await Promise.all([
      sb.from('life_pet_logs').select('id, user_id, pet_id, kind, title, day, next_due').in('user_id', users).gte('next_due', today).lte('next_due', in3),
      sb.from('life_pets').select('id, name').in('user_id', users),
    ])
    const PK: Record<string, string> = { vaccine: '💉 วัคซีน', vet: '🩺 หาหมอ', med: '💊 ยา', groom: '🛁 อาบน้ำ/ตัดขน', weight: '⚖️ ชั่งน้ำหนัก', food: '🍖 อาหาร', other: '📝 นัด' }
    for (const l of plogs || []) {
      const days = daysBetween(today, l.next_due)
      if (days !== 0 && days !== 3) continue
      const { data: later } = await sb.from('life_pet_logs').select('id').eq('pet_id', l.pet_id).eq('kind', l.kind).eq('title', l.title || '').gt('day', l.day).limit(1)
      if (later?.length) continue
      const name = (pets || []).find((p) => p.id === l.pet_id)?.name || 'น้อง'
      out.push({ user: l.user_id, key: `pet:${l.id}:${days}`, title: `🐾 ${name}: ${l.title || PK[l.kind] || 'นัด'} ${days === 0 ? 'วันนี้' : 'อีก 3 วัน'}`, body: l.next_due, url: `/pet?id=${l.pet_id}` })
    }
    const { data: plans } = await sb.from('life_plans').select('id, user_id, title, place').eq('start_date', tomorrow).in('user_id', users)
    for (const p of plans || []) out.push({ user: p.user_id, key: `p:${p.id}:${tomorrow}`, title: `🧳 พรุ่งนี้: ${p.title}`, body: p.place ? `ที่ ${p.place} — เช็กเอกสาร/เช็กลิสต์ก่อนออกเดินทาง` : 'เช็กเอกสาร/เช็กลิสต์ก่อนออกเดินทาง', url: `/plan?id=${p.id}` })
  }

  let sent = 0
  for (const n of out) {
    // จองคีย์ก่อนส่ง ถ้าเคยส่งแล้ว (คีย์ซ้ำ) ข้าม
    const { error } = await sb.from('life_push_sent').insert({ key: n.key })
    if (error) continue
    for (const s of subs.filter((x) => x.user_id === n.user)) {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ title: n.title, body: n.body, tag: n.key, url: n.url }), { TTL: 3600 })
        sent++
      } catch (e) {
        // อุปกรณ์ยกเลิกแล้ว/หมดอายุ → ลบทิ้ง
        const code = (e as { statusCode?: number }).statusCode
        if (code === 404 || code === 410) await sb.from('life_push_subs').delete().eq('id', s.id)
      }
    }
  }
  // ล้างบันทึกเก่าเกิน 3 วัน
  await sb.from('life_push_sent').delete().lt('created_at', new Date(Date.now() - 3 * 86400000).toISOString())
  return Response.json({ sent, candidates: out.length })
})
