import { useRef, useState } from 'react'
import { useApp } from '../lib/store'
import { THB, commas, sanitizeDecimal, shortDate, todayISO } from '../lib/format'
import { PET_LOG_KINDS, addMonthsISO, petAge, petDues, petKind, petLogKind } from '../lib/life'
import { Empty, Icon, TopBar } from '../components/ui'
import { navigate } from '../lib/router'
import PetPhoto from '../components/PetPhoto'

const dueLabel = (d) => (d < 0 ? `เลยมา ${-d} วัน` : d === 0 ? 'วันนี้' : d === 1 ? 'พรุ่งนี้' : `อีก ${d} วัน`)
// ชื่อที่ใช้บ่อย กดเติมชื่อรายการได้เร็ว
const QUICK = { vaccine: ['วัคซีนรวม', 'พิษสุนัขบ้า', 'วัคซีนแมวรวม', 'ลิวคีเมียแมว'], med: ['ถ่ายพยาธิ', 'หยดเห็บหมัด', 'ยาป้องกันพยาธิหนอนหัวใจ'], groom: ['อาบน้ำ', 'ตัดขน', 'ตัดเล็บ'], vet: ['ตรวจสุขภาพประจำปี', 'ทำฟัน'] }

// รายละเอียดสัตว์เลี้ยง (/pet?id=): ข้อมูล, นัดถัดไป, กราฟน้ำหนัก, บันทึกทั้งหมด, เพิ่มบันทึก (ตั้งนัดครั้งถัดไปได้)
export default function Pet() {
  const { pets, petLogs, updatePet, deletePet, addPetLog, deletePetLog, uploadPetPhoto } = useApp()
  const id = new URLSearchParams(window.location.search).get('id')
  const p = pets.find((x) => x.id === id)
  const today = todayISO()
  const [f, setF] = useState({ kind: 'vaccine', title: '', day: today, next_due: addMonthsISO(today, 12), value: '', cost: '', note: '' })
  const [err, setErr] = useState('')
  const [note, setNote] = useState(null)
  const [w, setW] = useState('') // น้ำหนักด่วน
  const [tab, setTab] = useState('all') // แท็บประวัติ
  const [busy, setBusy] = useState(false)
  const [photoMsg, setPhotoMsg] = useState('') // ผลการเปลี่ยนรูป แสดงใต้ปุ่มทันที
  const fileRef = useRef(null)
  if (!p) return <><TopBar title="สัตว์เลี้ยง" back /><div className="card"><Empty icon="🐾" text="ไม่พบสัตว์เลี้ยงนี้" /></div></>

  const logs = petLogs.filter((l) => l.pet_id === p.id)
  const dues = petDues(logs, today)
  const weights = logs.filter((l) => l.kind === 'weight' && l.value != null).slice(0, 12).reverse()
  const wMax = Math.max(1, ...weights.map((w) => Number(w.value)))
  const spent = logs.filter((l) => l.day.startsWith(today.slice(0, 4))).reduce((n, l) => n + Number(l.cost || 0), 0)
  const latestW = logs.find((l) => l.kind === 'weight' && l.value != null)
  const prevW = logs.filter((l) => l.kind === 'weight' && l.value != null)[1]
  const next = dues[0]
  // ประวัติแยกแท็บ: การรักษา = วัคซีน/หาหมอ/ยา
  const TABS = [['all', 'ทั้งหมด'], ['treat', '🩺 การรักษา'], ['weight', '⚖️ น้ำหนัก'], ['care', '🛁 ดูแล/อื่น ๆ']]
  const inTab = (l) => tab === 'all' || (tab === 'treat' ? ['vaccine', 'vet', 'med'].includes(l.kind) : tab === 'weight' ? l.kind === 'weight' : ['groom', 'food', 'other'].includes(l.kind))
  async function changePhoto(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true); setPhotoMsg('')
    try {
      const e2 = await uploadPetPhoto(p, file)
      setPhotoMsg(e2 ? `❌ ${e2}` : '✓ เปลี่ยนรูปแล้ว')
    } catch (x) { setPhotoMsg(`❌ ${x?.message || x}`) }
    setBusy(false)
  }
  async function quickWeight(e) {
    e.preventDefault()
    const e2 = await addPetLog({ pet_id: p.id, kind: 'weight', day: today, value: Number(w) })
    setErr(e2)
    if (!e2) setW('')
  }
  const pickKind = (k) => { const m = petLogKind(k).next; setF({ ...f, kind: k, title: '', next_due: m ? addMonthsISO(f.day, m * (k === 'vaccine' ? 1 : 1)) : '' }) }

  async function add(e) {
    e.preventDefault()
    const e2 = await addPetLog({ pet_id: p.id, kind: f.kind, title: f.title.trim(), day: f.day, next_due: f.next_due || null, value: f.kind === 'weight' ? Number(f.value) || null : null, cost: Number(f.cost) || null, note: f.note.trim() })
    setErr(e2)
    if (!e2) setF({ ...f, title: '', value: '', cost: '', note: '' })
  }

  return (
    <>
      <TopBar title={p.name} sub={[petKind(p.kind).label, p.breed, petAge(p.birth_date, today), p.sex === 'm' ? 'ผู้' : p.sex === 'f' ? 'เมีย' : ''].filter(Boolean).join(' · ')} back />
      {/* ส่วนหัว: รูปจริงของน้อง (เปลี่ยนได้) + นับถอยหลังนัดถัดไป + บันทึกน้ำหนักเร็ว */}
      <section className="card pet-hero">
        <div className="pet-hero-ph">
          <PetPhoto pet={p} size={128} />
          <button type="button" className="chip pet-cam" disabled={busy} onClick={() => fileRef.current?.click()}>{busy ? 'กำลังอัปโหลด…' : '📷 เปลี่ยนรูป'}</button>
          <input ref={fileRef} type="file" accept="image/*" className="sr-file" onChange={changePhoto} aria-label="เลือกรูปน้อง" />
          {photoMsg && <div className={`pet-photo-msg ${photoMsg.startsWith('❌') ? 'bad' : ''}`} role="status">{photoMsg}</div>}
        </div>
        <div className="pet-hero-info">
          {next ? (
            <div className="pet-cd">
              <span className="pet-cd-n">{next.days < 0 ? `+${-next.days}` : next.days}<small>{next.days < 0 ? ' วันที่เลย' : ' วัน'}</small></span>
              <span>{petLogKind(next.log.kind).emoji} {next.log.title || petLogKind(next.log.kind).label}<br /><span className="sub">{next.days < 0 ? 'เลยกำหนดแล้ว · ' : next.days === 0 ? 'วันนี้ · ' : 'นัดวันที่ '}{shortDate(next.log.next_due)}</span></span>
            </div>
          ) : <div className="sub">ยังไม่มีนัด · เพิ่มบันทึกแล้วตั้ง "นัดครั้งถัดไป" ได้</div>}
          <form className="pet-qw" onSubmit={quickWeight}>
            <span className="sub">⚖️ {latestW ? <>ล่าสุด <b>{latestW.value} กก.</b>{prevW ? ` (${Number(latestW.value) >= Number(prevW.value) ? '+' : ''}${(Number(latestW.value) - Number(prevW.value)).toFixed(2)})` : ''} · {shortDate(latestW.day)}</> : 'ยังไม่เคยชั่ง'}</span>
            <div className="row">
              <input className="input num" inputMode="decimal" placeholder="น้ำหนักวันนี้ (กก.)" value={commas(w)} onChange={(e) => setW(sanitizeDecimal(e.target.value))} aria-label="น้ำหนักวันนี้ กิโลกรัม" />
              <button className="btn primary" disabled={!Number(w)}>บันทึก</button>
            </div>
          </form>
        </div>
      </section>
      <div className="split">
        <div className="stack">
          <section className="card">
            <h2>📅 นัดถัดไป</h2>
            {dues.length === 0 && <div className="sub">ยังไม่มีนัด · ตอนเพิ่มบันทึกใส่ "นัดครั้งถัดไป" ได้ แอปจะเตือนให้</div>}
            <div className="list">
              {dues.map(({ log, days }) => (
                <div key={log.id} className="item">
                  <span className="pet-ico" aria-hidden="true">{petLogKind(log.kind).emoji}</span>
                  <div className="grow"><div className="ellipsis">{log.title || petLogKind(log.kind).label}</div><div className="sub">{shortDate(log.next_due)} · ครั้งก่อน {shortDate(log.day)}</div></div>
                  <span className={`tag ${days <= 3 ? 'warn' : ''}`}>{dueLabel(days)}</span>
                </div>
              ))}
            </div>
          </section>

          {weights.length > 0 && (
            <section className="card">
              <h2>⚖️ น้ำหนัก</h2>
              <div className="pet-wbars" role="img" aria-label={`น้ำหนักล่าสุด ${weights[weights.length - 1].value} กิโลกรัม`}>
                {weights.map((w) => (
                  <div key={w.id} className="pet-wbar"><span className="num">{w.value}</span><i style={{ height: `${(Number(w.value) / wMax) * 100}%` }} /><small>{shortDate(w.day)}</small></div>
                ))}
              </div>
            </section>
          )}

          <section className="card">
            <div className="card-head"><h2 style={{ margin: 0 }}>📋 ประวัติ</h2>{spent > 0 && <span className="sub">ปีนี้ใช้ไป {THB(spent)}</span>}</div>
            <div className="chips" style={{ flexWrap: 'wrap', marginBottom: 6 }}>
              {TABS.map(([k, l]) => <button key={k} className={`chip ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>{l} ({logs.filter((x) => (k === 'all' ? true : k === 'treat' ? ['vaccine', 'vet', 'med'].includes(x.kind) : k === 'weight' ? x.kind === 'weight' : ['groom', 'food', 'other'].includes(x.kind))).length})</button>)}
            </div>
            {logs.filter(inTab).length === 0 && <div className="sub">ยังไม่มีบันทึกในหมวดนี้</div>}
            <div className="list">
              {logs.filter(inTab).map((l) => (
                <div key={l.id} className="item">
                  <span className="pet-ico" aria-hidden="true">{petLogKind(l.kind).emoji}</span>
                  <div className="grow">
                    <div className="ellipsis">{l.title || petLogKind(l.kind).label}{l.kind === 'weight' && l.value != null ? ` · ${l.value} กก.` : ''}</div>
                    <div className="sub">{shortDate(l.day)}{l.next_due ? ` · นัดถัดไป ${shortDate(l.next_due)}` : ''}{l.cost ? ` · ${THB(Number(l.cost))}` : ''}{l.note ? ` · ${l.note}` : ''}</div>
                  </div>
                  <button className="icon-btn sm" aria-label="ลบบันทึก" onClick={async () => window.confirm('ลบบันทึกนี้?') && setErr(await deletePetLog(l.id))}><Icon.trash /></button>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <h2>โน้ต</h2>
            {note === null
              ? <div className="row between"><div className="sub" style={{ whiteSpace: 'pre-wrap' }}>{p.note || 'อาหารที่กิน แพ้อะไร เบอร์คลินิก ฯลฯ'}</div><button className="chip" onClick={() => setNote(p.note || '')}>แก้</button></div>
              : <><textarea className="input" rows={4} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} /><button className="btn primary sm" style={{ marginTop: 8 }} onClick={async () => { const e2 = await updatePet(p.id, { note: note.trim() }); setErr(e2); if (!e2) setNote(null) }}>บันทึกโน้ต</button></>}
          </section>
          <button className="btn danger sm" onClick={async () => { if (window.confirm(`ลบ ${p.name} และบันทึกทั้งหมด?`)) { const e2 = await deletePet(p.id); if (e2) setErr(e2); else navigate('/pets') } }}>ลบสัตว์เลี้ยงนี้</button>
        </div>

        <form className="card" onSubmit={add}>
          <h2>เพิ่มบันทึก</h2>
          <div className="field"><span>ประเภท</span>
            <div className="area-grid">{PET_LOG_KINDS.map((k) => <button type="button" key={k.key} className={`area-opt ${f.kind === k.key ? 'on' : ''}`} onClick={() => pickKind(k.key)}>{k.emoji} {k.label}</button>)}</div>
          </div>
          {f.kind === 'weight'
            ? <label className="field"><span>น้ำหนัก (กก.)</span><input className="input num" inputMode="decimal" required placeholder="เช่น 5.4" value={commas(f.value)} onChange={(e) => setF({ ...f, value: sanitizeDecimal(e.target.value) })} /></label>
            : <label className="field"><span>รายการ</span><input className="input" maxLength={120} placeholder={petLogKind(f.kind).label} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
                {QUICK[f.kind] && <div className="chips" style={{ flexWrap: 'wrap', marginTop: 6 }}>{QUICK[f.kind].map((q) => <button type="button" key={q} className="chip" onClick={() => setF({ ...f, title: q })}>{q}</button>)}</div>}
              </label>}
          <div className="grid2">
            <label className="field"><span>วันที่ทำ</span><input className="input" type="date" required value={f.day} onChange={(e) => setF({ ...f, day: e.target.value })} /></label>
            <label className="field"><span>นัดครั้งถัดไป</span><input className="input" type="date" min={f.day} value={f.next_due} onChange={(e) => setF({ ...f, next_due: e.target.value })} /></label>
          </div>
          <div className="chips" style={{ flexWrap: 'wrap' }}>
            {[[1, '+1 เดือน'], [3, '+3 เดือน'], [6, '+6 เดือน'], [12, '+1 ปี']].map(([m, l]) => <button type="button" key={m} className="chip" onClick={() => setF({ ...f, next_due: addMonthsISO(f.day, m) })}>{l}</button>)}
            <button type="button" className="chip" onClick={() => setF({ ...f, next_due: '' })}>ไม่มีนัด</button>
          </div>
          <label className="field"><span>ค่าใช้จ่าย (บาท)</span><input className="input num" inputMode="decimal" placeholder="0" value={commas(f.cost)} onChange={(e) => setF({ ...f, cost: sanitizeDecimal(e.target.value) })} /></label>
          <label className="field"><span>โน้ต</span><input className="input" maxLength={1000} placeholder="เช่น คลินิก, ชื่อยา" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
          <button className="btn primary block" style={{ marginTop: 12 }} disabled={f.kind === 'weight' && !Number(f.value)}>บันทึก</button>
        </form>
      </div>
      {err && <div className="err" role="alert">{err}</div>}
    </>
  )
}
