import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import { addDays, todayISO } from './format'

// ข้อมูลทั้งหมดของแอป "ชีวิตของฉัน" โหลดครั้งเดียวหลังล็อกอิน แล้วโหลดใหม่ทุกครั้งหลังเขียน (แบบเดียวกับ money-app)
const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

const EMPTY = { profile: null, goals: [], reminders: [], logs: [], plans: [], files: [], notes: [] }
const BUCKET = 'life-docs'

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
      q('life_reminder_logs').gte('day', addDays(todayISO(), -60)),
      q('life_plans').order('start_date', { ascending: true, nullsFirst: false }),
      q('life_plan_files').order('created_at'),
      q('life_day_notes').order('day').range(0, 9999),
    ])
    // ยังไม่ได้รัน SQL สร้างตาราง → แสดงหน้าตั้งค่าเริ่มต้นแทนการพัง
    const missing = res.slice(1).some((r) => r.error && /does not exist|schema cache|relation/i.test(r.error.message))
    setReady(!missing)
    const failed = res.find((r) => r.error)
    if (missing) setData({ ...EMPTY, profile: res[0].data })
    else if (failed) setError(failed.error.message)
    else setData({ profile: res[0].data, goals: res[1].data, reminders: res[2].data, logs: res[3].data, plans: res[4].data, files: res[5].data, notes: res[6].data })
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
    updateProfile: (patch) => run(supabase.from('profiles').update(patch).eq('id', userId)),
    signOut: () => supabase.auth.signOut(),
    clearRecovery: () => setRecovery(false),
  }), [run, refresh, userId])

  const value = { session, recovery, userId, ready, ...data, loading, error, refresh, ...api }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
