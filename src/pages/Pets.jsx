import { useState } from 'react'
import { useApp } from '../lib/store'
import { dayLabel, shortDate, todayISO } from '../lib/format'
import { PET_KINDS, petAge, petDues, petKind, petLogKind } from '../lib/life'
import { Empty, TopBar } from '../components/ui'
import { Link, navigate } from '../lib/router'

const dueLabel = (d) => (d < 0 ? `เลยมา ${-d} วัน` : d === 0 ? 'วันนี้' : d === 1 ? 'พรุ่งนี้' : `อีก ${d} วัน`)

// สัตว์เลี้ยง (/pets): การ์ดน้องแต่ละตัว + นัดที่ใกล้ถึงของทุกตัว + เพิ่มน้องใหม่
export default function Pets() {
  const { pets, petLogs, addPet } = useApp()
  const today = todayISO()
  const [f, setF] = useState({ name: '', kind: 'dog', breed: '', sex: '', birth_date: '' })
  const [err, setErr] = useState('')
  const dues = petDues(petLogs, today).filter((x) => x.days <= 30)

  async function create(e) {
    e.preventDefault()
    const r = await addPet({ name: f.name.trim(), kind: f.kind, breed: f.breed.trim(), sex: f.sex || null, birth_date: f.birth_date || null })
    if (r.error) setErr(r.error)
    else navigate(`/pet?id=${r.id}`)
  }

  return (
    <>
      <TopBar title="สัตว์เลี้ยง" sub="วัคซีน หาหมอ ยา อาบน้ำ น้ำหนัก · เตือนก่อนถึงนัด" back />
      <div className="split">
        <div className="stack">
          {dues.length > 0 && (
            <section className="card">
              <h2>📅 นัดที่ใกล้ถึง</h2>
              <div className="list">
                {dues.map(({ log, days }) => {
                  const pet = pets.find((p) => p.id === log.pet_id)
                  return (
                    <Link key={log.id} to={`/pet?id=${log.pet_id}`} className="item item-link">
                      <span className="pet-av sm" aria-hidden="true">{petKind(pet?.kind).emoji}</span>
                      <div className="grow"><div className="ellipsis">{petLogKind(log.kind).emoji} {log.title || petLogKind(log.kind).label} · {pet?.name}</div><div className="sub">{shortDate(log.next_due)}</div></div>
                      <span className={`tag ${days <= 3 ? 'warn' : ''}`}>{dueLabel(days)}</span>
                    </Link>
                  )
                })}
              </div>
            </section>
          )}
          {pets.length === 0 && <div className="card"><Empty icon="🐾" text="ยังไม่มีสัตว์เลี้ยง เพิ่มน้องตัวแรกได้เลย" /></div>}
          <div className="pet-grid">
            {pets.map((p) => {
              const logs = petLogs.filter((l) => l.pet_id === p.id)
              const next = petDues(logs, today)[0]
              const w = logs.find((l) => l.kind === 'weight' && l.value != null)
              return (
                <Link key={p.id} to={`/pet?id=${p.id}`} className="card pet-card">
                  <span className="pet-av" aria-hidden="true">{petKind(p.kind).emoji}</span>
                  <div className="grow">
                    <b className="pet-name">{p.name} {p.sex === 'm' ? '♂' : p.sex === 'f' ? '♀' : ''}</b>
                    <div className="sub">{[petKind(p.kind).label, p.breed, petAge(p.birth_date, today)].filter(Boolean).join(' · ')}</div>
                    <div className="sub">{w ? `⚖️ ${w.value} กก. (${dayLabel(w.day)})` : 'ยังไม่ได้ชั่งน้ำหนัก'}</div>
                    {next && <span className={`tag ${next.days <= 3 ? 'warn' : ''}`}>{petLogKind(next.log.kind).emoji} {next.log.title || petLogKind(next.log.kind).label} · {dueLabel(next.days)}</span>}
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
        <form className="card" onSubmit={create}>
          <h2>เพิ่มสัตว์เลี้ยง</h2>
          <label className="field"><span>ชื่อน้อง</span><input className="input" required maxLength={60} placeholder="เช่น มะม่วง" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <div className="field"><span>ชนิด</span>
            <div className="area-grid">{PET_KINDS.map((k) => <button type="button" key={k.key} className={`area-opt ${f.kind === k.key ? 'on' : ''}`} onClick={() => setF({ ...f, kind: k.key })}>{k.emoji} {k.label}</button>)}</div>
          </div>
          <div className="grid2">
            <label className="field"><span>สายพันธุ์</span><input className="input" maxLength={60} placeholder="เช่น ชิสุ" value={f.breed} onChange={(e) => setF({ ...f, breed: e.target.value })} /></label>
            <label className="field"><span>เพศ</span>
              <select className="input" value={f.sex} onChange={(e) => setF({ ...f, sex: e.target.value })}><option value="">ไม่ระบุ</option><option value="m">ผู้ ♂</option><option value="f">เมีย ♀</option></select>
            </label>
          </div>
          <label className="field"><span>วันเกิด (ไม่บังคับ)</span><input className="input" type="date" value={f.birth_date} onChange={(e) => setF({ ...f, birth_date: e.target.value })} /></label>
          <button className="btn primary block" style={{ marginTop: 12 }} disabled={!f.name.trim()}>เพิ่มน้อง ›</button>
        </form>
      </div>
      {err && <div className="err" role="alert">{err}</div>}
    </>
  )
}
