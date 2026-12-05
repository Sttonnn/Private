import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import { addDays, todayISO } from './format'

// ข้อมูลทั้งหมดของแอป "ชีวิตของฉัน" โหลดครั้งเดียวหลังล็อกอิน แล้วโหลดใหม่ทุกครั้งหลังเขียน (แบบเดียวกับ money-app)
const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

const EMPTY = { profile: null, goals: [], reminders: [], logs: [], plans: [], files: [], notes: [], checkins: [], annivs: [], quotas: [], pushSubs: [], tasks: [], journal: [], pets: [], petLogs: [], money: { accounts: [], balances: [], snaps: [] } }
const BUCKET = 'life-docs'

// ย่อรูปในเครื่องก่อนอัปโหลด (ประหยัดพื้นที่ + โหลดเร็ว)
// ลอง createImageBitmap ก่อน ถ้าไม่ได้ (เช่นรูป HEIC บางเครื่อง) ใช้ <img> ถอดรูปแทน — ถ้ายังไม่ได้ใช้ไฟล์เดิม
async function decode(file) {
  try { return await createImageBitmap(file) } catch { /* ลองวิธีถัดไป */ }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    await new Promise((ok, bad) => { img.onload = ok; img.onerror = bad; img.src = url })
    return img
  } finally { setTimeout(() => URL.revokeObjectURL(url), 1000) }
}
async function shrinkImage(file, max) {
  try {
    const src = await decode(file)
    const w0 = src.width || src.naturalWidth, h0 = src.height || src.naturalHeight
    const k = Math.min(1, max / Math.max(w0, h0))
    const c = document.createElement('canvas')
    c.width = Math.round(w0 * k); c.height = Math.round(h0 * k)
    c.getContext('2d').drawImage(src, 0, 0, c.width, c.height)
    const b = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.85))
    return b || file
  } catch { return file }
}
// แปลข้อความผิดพลาดจากฐานข้อมูล/ที่เก็บไฟล์ให้ผู้ใช้เข้าใจ
export function friendlyError(msg) {
  if (!msg) return ''
  if (/photo_path|column .* does not exist|schema cache/i.test(msg)) return 'ยังไม่ได้รัน SQL ชุดล่าสุดใน Supabase (ช่องเก็บรูปน้องยังไม่มี) — รันไฟล์ SQL ตั้งค่าอีกครั้งแล้วลองใหม่'
  if (/bucket not found/i.test(msg)) return 'ยังไม่มีที่เก็บไฟล์ life-docs — รันไฟล์ SQL ตั้งค่าใน Supabase อีกครั้งแล้วลองใหม่'
  if (/row-level security|policy|unauthorized|403/i.test(msg)) return 'ไม่มีสิทธิ์อัปโหลดไฟล์ — รันไฟล์ SQL ตั้งค่าใน Supabase อีกครั้ง (ส่วนสิทธิ์ของ life-docs) แล้วลองใหม่'
  if (/exceeded|too large|413/i.test(msg)) return 'ไฟล์ใหญ่เกินไป ลองรูปอื่นหรือถ่ายใหม่'
  return msg
}

export function AppProvider({ children }) {
  const [session, setSession] = useState(undefined) // undefined = กำลังโหลด, null = ยังไม่ล็อกอิน
  const [recovery, setRecovery] = useState(false)
  const [data, setData] = useState(EMPTY)
  const [ready, setReady] = useState(true) // false = ยังไม่ได้สร้างตารางในฐานข้อมูล (ต้องรัน SQL ก่อน)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null))
    const { data: sub } = supabase.auth.onAuthStateChange((evt, s) => {
      setSession(s ?? null)
      if (evt === 'PASSWORD_RECOVERY') setRecovery(true)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  const userId = session?.user?.id

  const refresh = useCallback(async () => {
    if (!userId) return
    setLoading(true); setError('')
    const q = (t) => supabase.from(t).select('*')
    const res = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
      q('life_goals').order('year', { ascending: false }).order('created_at'),
      q('life_reminders').order('time'),
      q('life_reminder_logs').gte('day', addDays(todayISO(), -400)).range(0, 9999),
      q('life_plans').order('start_date', { ascending: true, nullsFirst: false }),
      q('life_plan_files').order('created_at'),
      q('life_day_notes').order('day').range(0, 9999),
      q('life_goal_checkins').order('month'),
      q('life_anniversaries').order('date'),
      q('life_leave_quota'),
      supabase.from('life_push_subs').select('id, endpoint, user_agent, created_at'),
      q('life_tasks').gte('day', addDays(todayISO(), -30)).order('created_at'),
      q('life_journal').gte('day', addDays(todayISO(), -400)).order('day'),
      q('life_pets').order('created_at'),
      q('life_pet_logs').order('day', { ascending: false }).range(0, 4999),
    ])
    // ข้อมูลจากแอป "เงินของฉัน" (ฐานข้อมูลเดียวกัน) สำหรับเป้าหมายที่ผูกยอดเงินออม/กองทุนฯ — โหลดไม่ได้ก็ไม่เป็นไร
    const y0 = `${Number(todayISO().slice(0, 4)) - 1}-01`
    const mres = await Promise.all([
      supabase.from('accounts').select('id, name, kind, balance, include_in_total'),
      supabase.from('account_balances').select('account_id, month, amount').gte('month', y0).range(0, 9999),
      supabase.from('net_worth_snapshots').select('month, assets, provident_fund').gte('month', y0).order('month'),
    ])
    const money = { accounts: mres[0].data || [], balances: mres[1].data || [], snaps: mres[2].data || [] }
    // ยังไม่ได้รัน SQL สร้างตาราง → แสดงหน้าตั้งค่าเริ่มต้นแทนการพัง
    const missing = res.slice(1).some((r) => r.error && /does not exist|schema cache|relation/i.test(r.error.message))
    setReady(!missing)
    const failed = res.find((r) => r.error)
    if (missing) setData({ ...EMPTY, profile: res[0].data })
    else if (failed) setError(failed.error.message)
    else setData({ profile: res[0].data, goals: res[1].data, reminders: res[2].data, logs: res[3].data, plans: res[4].data, files: res[5].data, notes: res[6].data, checkins: res[7].data, annivs: res[8].data, quotas: res[9].data, pushSubs: res[10].data, tasks: res[11].data, journal: res[12].data, pets: res[13].data, petLogs: res[14].data, money })
    setLoading(false)
  }, [userId])

  useEffect(() => {
    if (userId) refresh()
    else setData(EMPTY)
  }, [userId, refresh])

  const run = useCallback(async (promise) => {
    const { error } = await promise
    if (error) return error.message
    await refresh()
    return ''
  }, [refresh])

  const api = useMemo(() => ({
    addGoal: (row) => run(supabase.from('life_goals').insert(row)),
    updateGoal: (id, patch) => run(supabase.from('life_goals').update(patch).eq('id', id)),
    deleteGoal: (id) => run(supabase.from('life_goals').delete().eq('id', id)),
    addReminder: (row) => run(supabase.from('life_reminders').insert(row)),
    updateReminder: (id, patch) => run(supabase.from('life_reminders').update(patch).eq('id', id)),
    deleteReminder: (id) => run(supabase.from('life_reminders').delete().eq('id', id)),
    // ติ๊ก/ยกเลิก "ทำแล้ว" ของแจ้งเตือนในวันนั้น
    toggleDone: (reminder, day, done) => run(done
      ? supabase.from('life_reminder_logs').insert({ reminder_id: reminder.id, day })
      : supabase.from('life_reminder_logs').delete().eq('reminder_id', reminder.id).eq('day', day)),
    addPlan: async (row) => {
      const { data: got, error } = await supabase.from('life_plans').insert(row).select('id').single()
      if (error) return { error: error.message }
      await refresh()
      return { id: got.id }
    },
    updatePlan: (id, patch) => run(supabase.from('life_plans').update(patch).eq('id', id)),
    deletePlan: async (plan, files) => {
      if (files.length) await supabase.storage.from(BUCKET).remove(files.map((f) => f.path))
      return run(supabase.from('life_plans').delete().eq('id', plan.id))
    },
    // อัปโหลดไฟล์เข้าโฟลเดอร์ส่วนตัว <user_id>/<plan_id>/ แล้วบันทึกรายการไฟล์
    uploadFile: async (plan, file) => {
      const safe = file.name.replace(/[^\w.\-ก-๙]+/g, '_').slice(-80)
      const path = `${userId}/${plan.id}/${Date.now()}-${safe}`
      const up = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type || undefined })
      if (up.error) return up.error.message
      return run(supabase.from('life_plan_files').insert({ plan_id: plan.id, name: file.name, path, size: file.size, mime: file.type || null }))
    },
    // ลิงก์เปิดไฟล์แบบหมดอายุใน 10 นาที (ไฟล์ไม่เป็นสาธารณะ)
    fileUrl: async (f) => {
      const { data: got, error } = await supabase.storage.from(BUCKET).createSignedUrl(f.path, 600)
      return error ? null : got.signedUrl
    },
    deleteFile: async (f) => {
      await supabase.storage.from(BUCKET).remove([f.path])
      return run(supabase.from('life_plan_files').delete().eq('id', f.id))
    },
    // แพลนทั้งปี: โน้ต/ไฮไลต์รายวัน และวันหยุด
    addNote: (row) => run(supabase.from('life_day_notes').insert(row)),
    addNotes: (rows) => run(supabase.from('life_day_notes').insert(rows)),
    updateNote: (id, patch) => run(supabase.from('life_day_notes').update(patch).eq('id', id)),
    deleteNote: (id) => run(supabase.from('life_day_notes').delete().eq('id', id)),
    // บันทึกค่าความคืบหน้าของเดือนนั้น (ทับค่าเดิมของเดือนเดียวกัน)
    setCheckin: (goalId, month, value) => run(supabase.from('life_goal_checkins').upsert({ goal_id: goalId, month, value }, { onConflict: 'goal_id,month' })),
    // วันสำคัญที่วนทุกปี
    addAnniv: (row) => run(supabase.from('life_anniversaries').insert(row)),
    updateAnniv: (id, patch) => run(supabase.from('life_anniversaries').update(patch).eq('id', id)),
    deleteAnniv: (id) => run(supabase.from('life_anniversaries').delete().eq('id', id)),
    // โควตาวันลาต่อปี
    setQuota: (year, kind, days) => run(supabase.from('life_leave_quota').upsert({ user_id: userId, year, kind, days }, { onConflict: 'user_id,year,kind' })),
    // อุปกรณ์รับแจ้งเตือนตอนปิดแอป
    savePushSub: (sub) => run(supabase.from('life_push_subs').upsert({ ...sub, user_agent: navigator.userAgent.slice(0, 200) }, { onConflict: 'endpoint' })),
    deletePushSub: (endpoint) => run(supabase.from('life_push_subs').delete().eq('endpoint', endpoint)),
    // 3 เรื่องสำคัญวันนี้ / โฟกัสสัปดาห์
    addTask: (row) => run(supabase.from('life_tasks').insert(row)),
    updateTask: (id, patch) => run(supabase.from('life_tasks').update(patch).eq('id', id)),
    deleteTask: (id) => run(supabase.from('life_tasks').delete().eq('id', id)),
    // ยกงานที่ค้างไปวันนี้ทั้งหมดในครั้งเดียว
    moveTasks: (ids, day) => run(supabase.from('life_tasks').update({ day }).in('id', ids)),
    // สรุปวัน (1 แถวต่อวัน เขียนทับ)
    saveJournal: (day, patch) => run(supabase.from('life_journal').upsert({ user_id: userId, day, ...patch }, { onConflict: 'user_id,day' })),
    // สัตว์เลี้ยง
    addPet: async (row) => {
      const { data: got, error } = await supabase.from('life_pets').insert(row).select('id').single()
      if (error) return { error: error.message }
      await refresh()
      return { id: got.id }
    },
    updatePet: (id, patch) => run(supabase.from('life_pets').update(patch).eq('id', id)),
    deletePet: (id) => run(supabase.from('life_pets').delete().eq('id', id)),
    // รูปน้อง: ย่อเหลือด้านยาวสุด 640px (JPEG) ก่อนอัปโหลด แล้วลบรูปเก่า
    uploadPetPhoto: async (pet, file) => {
      const blob = await shrinkImage(file, 640)
      const path = `${userId}/pets/${pet.id}-${Date.now()}.jpg`
      const up = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: blob.type || 'image/jpeg' })
      if (up.error) return friendlyError(up.error.message)
      const e2 = await run(supabase.from('life_pets').update({ photo_path: path }).eq('id', pet.id))
      if (e2) { await supabase.storage.from(BUCKET).remove([path]); return friendlyError(e2) }
      if (pet.photo_path) await supabase.storage.from(BUCKET).remove([pet.photo_path])
      return ''
    },
    // ลิงก์รูปแบบหมดอายุ 1 ชม. (bucket ไม่สาธารณะ)
    signedUrl: async (path) => {
      const { data: got, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600)
      return error ? null : got.signedUrl
    },
    addPetLog: (row) => run(supabase.from('life_pet_logs').insert(row)),
    updatePetLog: (id, patch) => run(supabase.from('life_pet_logs').update(patch).eq('id', id)),
    deletePetLog: (id) => run(supabase.from('life_pet_logs').delete().eq('id', id)),
    updateProfile: (patch) => run(supabase.from('profiles').update(patch).eq('id', userId)),
    signOut: () => supabase.auth.signOut(),
    clearRecovery: () => setRecovery(false),
  }), [run, refresh, userId])

  const value = { session, recovery, userId, ready, ...data, loading, error, refresh, ...api }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
