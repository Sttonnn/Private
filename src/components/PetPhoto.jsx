import { useEffect, useState } from 'react'
import { useApp } from '../lib/store'
import { petKind } from '../lib/life'

// รูปน้อง: ใช้รูปจริงถ้าอัปโหลดไว้ (ลิงก์ชั่วคราวจาก storage, จำไว้ในหน่วยความจำ) ไม่งั้นแสดงอีโมจิตามชนิด
const cache = new Map()
export default function PetPhoto({ pet, size = 64, className = '' }) {
  const { signedUrl } = useApp()
  const path = pet?.photo_path
  const [url, setUrl] = useState(() => (path ? cache.get(path) : null))
  useEffect(() => {
    let live = true
    if (!path) { setUrl(null); return }
    if (cache.has(path)) { setUrl(cache.get(path)); return }
    signedUrl(path).then((u) => { if (u) cache.set(path, u); if (live) setUrl(u) })
    return () => { live = false }
  }, [path, signedUrl])
  const style = { width: size, height: size, fontSize: Math.round(size * 0.58) }
  return url
    ? <img className={`pet-photo ${className}`} src={url} alt={pet.name} style={style} />
    : <span className={`pet-photo emoji ${className}`} style={style} aria-hidden="true">{petKind(pet?.kind).emoji}</span>
}
