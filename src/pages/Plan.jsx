import { useRef, useState } from 'react'
import { useApp } from '../lib/store'
import { THB, commas, sanitizeDecimal, shortDate, todayISO } from '../lib/format'
import { KINDS, fmtSize, kindOf, planDays, planStatus } from '../lib/life'
import { CatIcon, Empty, Icon, TopBar } from '../components/ui'
import { navigate } from '../lib/router'

// รายละเอียดแผน (/plan?id=...): ข้อมูลทริป, ไฟล์เอกสาร (อัปโหลดเก็บแบบส่วนตัว), ลิงก์, เช็กลิสต์, โน้ต
export default function Plan() {
  const { plans, files, updatePlan, deletePlan, uploadFile, fileUrl, deleteFile } = useApp()
  const id = new URLSearchParams(window.location.search).get('id')
  const p = plans.find((x) => x.id === id)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState('')
  const [edit, setEdit] = useState(null)
  const [link, setLink] = useState({ label: '', url: '' })
  const [item, setItem] = useState('')
  const [note, setNote] = useState(null)
  const inputRef = useRef(null)
  if (!p) return <><TopBar title="แผน" back /><div className="card"><Empty icon="🧳" text="ไม่พบแผนนี้" /></div></>

  const myFiles = files.filter((f) => f.plan_id === p.id)
  const links = Array.isArray(p.links) ? p.links : []
  const checks = Array.isArray(p.checklist) ? p.checklist : []
  const st = planStatus(p, todayISO())
  const save = async (patch) => setErr(await updatePlan(p.id, patch))

  async function onFiles(list) {
    for (const file of list) {
      if (file.size > 20 * 1024 * 1024) { setErr(`"${file.name}" ใหญ่เกิน 20 MB`); continue }
      setBusy(`กำลังอัปโหลด ${file.name}…`)
      const e2 = await uploadFile(p, file)
      if (e2) { setErr(e2); break }
    }
    setBusy('')
    if (inputRef.current) inputRef.current.value = ''
  }
  async function open(f) {
    const w = window.open('', '_blank') // เปิดหน้าต่างก่อน (iOS บล็อก popup ที่เปิดหลัง await)
    const url = await fileUrl(f)
    if (!url) { w?.close(); setErr('เปิดไฟล์ไม่สำเร็จ'); return }
    if (w) w.location.href = url; else window.location.href = url
  }
  function addLink() {
    let url = link.url.trim()
    if (!url) return
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url
    save({ links: [...links, { label: link.label.trim() || url.replace(/^https?:\/\//, '').slice(0, 40), url }] })
    setLink({ label: '', url: '' })
  }

  return (
    <>
      <TopBar title={p.title} sub={`${kindOf(p.kind).label} · ${st.label}`} back right={<button className="chip" onClick={() => setEdit(edit ? null : { ...p, budget: p.budget ?? '' })}>{edit ? 'ปิด' : 'แก้ไข'}</button>} />
      <section className="plan-hero">
        <CatIcon value={kindOf(p.kind).icon} />
        <div className="grow">
          <div className="plan-dates">{p.start_date ? `${shortDate(p.start_date)}${p.end_date && p.end_date !== p.start_date ? ` – ${shortDate(p.end_date)}` : ''}` : 'ยังไม่กำหนดวัน'}</div>
          <div className="sub">{p.start_date ? `${planDays(p)} วัน` : ''}{p.place ? ` · ${p.place}` : ''}{p.budget ? ` · งบ ${THB(p.budget)}` : ''}</div>
        </div>
        {st.state === 'soon' && <div className="plan-count"><b className="hnum">{st.days}</b><small>วัน</small></div>}
      </section>

      {edit && (
        <form className="card section" onSubmit={async (e) => { e.preventDefault(); await save({ title: edit.title.trim(), kind: edit.kind, start_date: edit.start_date || null, end_date: edit.end_date || edit.start_date || null, place: edit.place.trim(), budget: Number(edit.budget) || null }); setEdit(null) }}>
          <label className="field"><span>ชื่อแผน</span><input className="input" required value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></label>
          <div className="area-grid" style={{ marginTop: 8 }}>{KINDS.map((k) => <button type="button" key={k.key} className={`area-opt ${edit.kind === k.key ? 'on' : ''}`} onClick={() => setEdit({ ...edit, kind: k.key })}><CatIcon value={k.icon} size="sm" />{k.label}</button>)}</div>
          <div className="grid2">
            <label className="field"><span>วันเริ่ม</span><input className="input" type="date" value={edit.start_date ?? ''} onChange={(e) => setEdit({ ...edit, start_date: e.target.value })} /></label>
            <label className="field"><span>วันจบ</span><input className="input" type="date" value={edit.end_date ?? ''} onChange={(e) => setEdit({ ...edit, end_date: e.target.value })} /></label>
          </div>
          <label className="field"><span>สถานที่</span><input className="input" value={edit.place} onChange={(e) => setEdit({ ...edit, place: e.target.value })} /></label>
          <label className="field"><span>งบประมาณ (บาท)</span><input className="input num" inputMode="decimal" value={commas(edit.budget)} onChange={(e) => setEdit({ ...edit, budget: sanitizeDecimal(e.target.value) })} /></label>
          <button className="btn primary block" style={{ marginTop: 10 }}>บันทึก</button>
          <button type="button" className="btn danger block" style={{ marginTop: 8 }} onClick={async () => { if (window.confirm(`ลบแผน "${p.title}" และไฟล์ทั้งหมด?`)) { const e2 = await deletePlan(p, myFiles); if (e2) setErr(e2); else navigate('/plans', { replace: true }) } }}>ลบแผนนี้</button>
        </form>
      )}

      <div className="split section">
        <div className="stack">
          <section className="card">
            <div className="card-head"><h2>เอกสาร ({myFiles.length})</h2>
              <button className="btn primary sm" onClick={() => inputRef.current?.click()} disabled={!!busy}><Icon.plus /> แนบไฟล์</button></div>
            <input ref={inputRef} type="file" multiple accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt" hidden onChange={(e) => onFiles([...e.target.files])} />
            {busy && <div className="note">{busy}</div>}
            {myFiles.length === 0 && !busy && <div className="sub">แนบตั๋วเครื่องบิน ใบจองโรงแรม วีซ่า ประกันเดินทาง ฯลฯ (รูป/PDF ไฟล์ละไม่เกิน 20 MB) — เก็บแบบส่วนตัว มีแค่บัญชีนายท่านที่เปิดได้</div>}
            <div className="list">
              {myFiles.map((f) => (
                <div className="item item-link" key={f.id} role="button" tabIndex={0} onClick={() => open(f)}>
                  <span className="file-ic">{(f.mime || '').startsWith('image/') ? '🖼️' : (f.mime || '').includes('pdf') ? '📄' : '📎'}</span>
                  <div className="grow"><div className="ellipsis">{f.name}</div><div className="sub">{fmtSize(f.size)} · แตะเพื่อเปิด</div></div>
                  <button className="icon-btn sm" aria-label="ลบไฟล์" onClick={async (e) => { e.stopPropagation(); if (window.confirm(`ลบไฟล์ "${f.name}"?`)) setErr(await deleteFile(f)) }}><Icon.trash /></button>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <h2>ลิงก์</h2>
            <div className="list">
              {links.map((l, i) => (
                <div className="item" key={i}>
                  <Icon.link />
                  <a className="grow ellipsis link" href={l.url} target="_blank" rel="noreferrer noopener">{l.label}</a>
                  <button className="icon-btn sm" aria-label="ลบลิงก์" onClick={() => save({ links: links.filter((_, j) => j !== i) })}><Icon.trash /></button>
                </div>
              ))}
            </div>
            <div className="grid2" style={{ marginTop: 8 }}>
              <input className="input" placeholder="ชื่อ เช่น ใบจองโรงแรม" value={link.label} onChange={(e) => setLink({ ...link, label: e.target.value })} />
              <input className="input" placeholder="ลิงก์ (Google Drive, อีเมล…)" inputMode="url" value={link.url} onChange={(e) => setLink({ ...link, url: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && addLink()} />
            </div>
            <button className="btn ghost block" style={{ marginTop: 8 }} disabled={!link.url.trim()} onClick={addLink}>เพิ่มลิงก์</button>
          </section>
        </div>

        <div className="stack">
          <section className="card">
            <div className="card-head"><h2>เช็กลิสต์</h2><span className="sub">{checks.filter((c) => c.done).length}/{checks.length}</span></div>
            <div className="list">
              {checks.map((c, i) => (
                <label className="item todo" key={i}>
                  <input type="checkbox" checked={!!c.done} onChange={() => save({ checklist: checks.map((x, j) => (j === i ? { ...x, done: !x.done } : x)) })} />
                  <span className={`grow ${c.done ? 'strike' : ''}`}>{c.text}</span>
                  <button className="icon-btn sm" aria-label="ลบ" onClick={(e) => { e.preventDefault(); save({ checklist: checks.filter((_, j) => j !== i) }) }}><Icon.trash /></button>
                </label>
              ))}
            </div>
            <div className="row" style={{ marginTop: 8 }}>
              <input className="input" placeholder="เช่น พาสปอร์ต, ปลั๊กแปลง, แลกเงิน" value={item} onChange={(e) => setItem(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && item.trim()) { save({ checklist: [...checks, { text: item.trim(), done: false }] }); setItem('') } }} />
              <button className="btn ghost" disabled={!item.trim()} onClick={() => { save({ checklist: [...checks, { text: item.trim(), done: false }] }); setItem('') }}>เพิ่ม</button>
            </div>
          </section>

          <section className="card">
            <h2>โน้ต</h2>
            <textarea className="input" rows={6} maxLength={4000} placeholder="ตารางเที่ยว เบอร์ติดต่อ เลขที่การจอง…" value={note ?? p.note} onChange={(e) => setNote(e.target.value)} />
            <button className="btn primary block" style={{ marginTop: 8 }} disabled={note === null || note === p.note} onClick={async () => { await save({ note }); setNote(null) }}>บันทึกโน้ต</button>
          </section>
        </div>
      </div>
      {err && <div className="err" role="alert">{err}</div>}
    </>
  )
}
