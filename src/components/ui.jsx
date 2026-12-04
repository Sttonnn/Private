import { useEffect, useState } from 'react'
import { Link, usePath, navigate } from '../lib/router'
import { useApp } from '../lib/store'
import { monthLong, todayISO, ymOf } from '../lib/format'
import { CAT_ICONS, iconKey } from '../lib/catIcons'

// ===== ไอคอนเส้น (SVG วาดเอง ไม่ใช้ emoji ในเมนู) =====
function Svg({ children, size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}
export const Icon = {
  flag: () => <Svg><path d="M5.5 21V4M5.5 4.5h11l-2 4 2 4h-11" /></Svg>,
  clock: () => <Svg><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Svg>,
  plane: () => <Svg><path d="M10.5 20.5 12 15l-6-2-2 2-1-.5L4 11l7 .5 3-6.5a1.5 1.5 0 0 1 2.8 1L15 13l6 2-.5 1.5-7-1-1.5 5.5Z" /></Svg>,
  file: () => <Svg><path d="M6 3.5h8l4 4v13H6z" /><path d="M14 3.5v4h4M9 12h6M9 15.5h6" /></Svg>,
  link: () => <Svg><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></Svg>,
  check: () => <Svg><path d="m5 12.5 4.5 4.5L19 7.5" /></Svg>,
  money: () => <Svg><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /><path d="M6.5 9.5h.01M17.5 14.5h.01" /></Svg>,
  home: () => <Svg><path d="M3.5 11 12 4l8.5 7" /><path d="M5.5 9.5V19a1 1 0 0 0 1 1h3.5v-5.5h4V20H17.5a1 1 0 0 0 1-1V9.5" /></Svg>,
  history: () => <Svg><rect x="5" y="3" width="14" height="18" rx="2.2" /><path d="M8.3 8h7.4M8.3 12h7.4M8.3 16h4.5" /></Svg>,
  stats: () => <Svg><rect x="3.5" y="3.5" width="17" height="17" rx="2" /><path d="M3.5 9h17M3.5 14.5h17M9.5 9v11.5" /></Svg>,
  wallet: () => <Svg><path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v4" /><rect x="4" y="7.5" width="16.5" height="12" rx="2.5" /><path d="M16 13.5h.01" /></Svg>,
  sparkle: () => <Svg><path d="M12 3.5 13.7 9l5.3 1.7-5.3 1.8L12 18l-1.7-5.5L5 10.7 10.3 9 12 3.5z" /></Svg>,
  target: () => <Svg><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" /></Svg>,
  budget: () => <Svg><path d="M12 3.5v17" /><path d="M16.5 7.5c0-1.7-2-3-4.5-3s-4.5 1.3-4.5 3 1.6 2.6 4.5 3.2 4.5 1.6 4.5 3.3-2 3-4.5 3-4.5-1.3-4.5-3" /></Svg>,
  bill: () => <Svg><path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2z" /><path d="M9 8.5h6M9 12.5h6" /></Svg>,
  paw: () => <Svg><circle cx="7" cy="9.5" r="1.8" /><circle cx="10.5" cy="6" r="1.8" /><circle cx="14.5" cy="6" r="1.8" /><circle cx="18" cy="9.5" r="1.8" /><path d="M12.5 11.5c-2.6 0-5 3.2-5 5.3 0 1.6 1.4 2.2 2.6 2.2 1 0 1.6-.5 2.4-.5s1.4.5 2.4.5c1.2 0 2.6-.6 2.6-2.2 0-2.1-2.4-5.3-5-5.3Z" /></Svg>,
  gift: () => <Svg><rect x="4" y="9" width="16" height="11" rx="1.5" /><path d="M3 9h18M12 9v11M12 9c-1.5-3-5-4-5-1.5S10 9 12 9Zm0 0c1.5-3 5-4 5-1.5S14 9 12 9Z" /></Svg>,
  calendar: () => <Svg><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M8.5 3v4M15.5 3v4" /></Svg>,
  heart: () => <Svg><path d="M12 20s-7.5-4.6-7.5-10.3A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z" /></Svg>,
  calc: () => <Svg><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8.5 7h7M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M15.5 15v2.5" /></Svg>,
  gear: () => <Svg><circle cx="12" cy="12" r="3" /><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M6 18l1.6-1.6M16.4 7.6 18 6" /></Svg>,
  menu: () => <Svg><path d="M4 7h16M4 12h16M4 17h11" /></Svg>,
  plus: () => <Svg><path d="M12 5v14M5 12h14" /></Svg>,
  logout: () => <Svg><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" /><path d="M10 16l-4-4 4-4M6 12h10" /></Svg>,
  download: () => <Svg><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14" /></Svg>,
  trash: () => <Svg size={18}><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12.2a1.5 1.5 0 0 0 1.5 1.3h6.4a1.5 1.5 0 0 0 1.5-1.3L17.5 7M10.5 11v6M13.5 11v6" /></Svg>,
  repeat: () => <Svg><path d="M4 11V9.5A3.5 3.5 0 0 1 7.5 6H19l-3-3M20 13v1.5a3.5 3.5 0 0 1-3.5 3.5H5l3 3" /></Svg>,
  shield: () => <Svg><path d="M12 3.5 5 6.3v5.2c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9V6.3z" /><path d="m9 12 2.2 2.2L15.5 10" /></Svg>,
  bell: () => <Svg><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z" /><path d="M10 20.5a2 2 0 0 0 4 0" /></Svg>,
  card: () => <Svg><rect x="3" y="5.5" width="18" height="13" rx="2.2" /><path d="M3 10h18M6.5 15h4" /></Svg>,
  alert: () => <Svg><path d="M12 4 3 19.5h18z" /><path d="M12 10v4.5M12 17h.01" /></Svg>,
  chat: () => <Svg><path d="M4.5 5.5h15v10h-8l-4.5 3.5v-3.5H4.5z" /></Svg>,
  sun: () => <Svg><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></Svg>,
  moon: () => <Svg><path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z" /></Svg>,
  up: () => <Svg size={16}><path d="M12 19V6M6 11l6-6 6 6" /></Svg>,
  down: () => <Svg size={16}><path d="M12 5v13M6 13l6 6 6-6" /></Svg>,
}

// ===== โครงเมนูของแอป "ชีวิตของฉัน" (ใช้ร่วมทั้งแถบข้างจอคอมและหน้า "เพิ่มเติม" บนมือถือ) =====
export const NAV_GROUPS = [
  { title: 'ภาพรวม', items: [
    { to: '/', label: 'วันนี้', icon: 'home', sub: 'สิ่งที่ต้องทำวันนี้ เป้าหมาย แผนที่ใกล้ถึง' },
  ] },
  { title: 'ชีวิตของฉัน', items: [
    { to: '/tasks', label: 'เรื่องสำคัญ & โฟกัส', icon: 'check', sub: '3 เรื่องสำคัญรายวัน โฟกัสรายสัปดาห์ ย้อนหลัง' },
    { to: '/journal', label: 'สรุปวัน', icon: 'moon', sub: 'บันทึก 1 บรรทัด + ขอบคุณ 1 เรื่อง ย้อนหลัง' },
    { to: '/goals', label: 'เป้าหมายประจำปี', icon: 'flag', sub: 'ตั้งเป้า ติดตามความคืบหน้าทั้งปี' },
    { to: '/reminders', label: 'แจ้งเตือนประจำวัน', icon: 'bell', sub: 'กินยา ออกกำลังกาย สิ่งที่ทำทุกวัน' },
    { to: '/pets', label: 'สัตว์เลี้ยง', icon: 'paw', sub: 'วัคซีน หาหมอ ยา น้ำหนัก เตือนก่อนนัด' },
    { to: '/dates', label: 'วันสำคัญ', icon: 'gift', sub: 'วันเกิด ครบรอบ ต่อภาษี/ประกัน เตือนล่วงหน้า' },
    { to: '/year', label: 'แพลนทั้งปี', icon: 'calendar', sub: 'ปฏิทิน 12 เดือนในหน้าเดียว วันหยุด ไฮไลต์' },
    { to: '/plans', label: 'วันหยุด & แผน', icon: 'plane', sub: 'รวมเอกสาร ตั๋ว ใบจอง ลิงก์ เช็กลิสต์' },
  ] },
  { title: 'บัญชีผู้ใช้', items: [
    { to: '/settings', label: 'ตั้งค่า', icon: 'gear', sub: 'ธีม สีหลัก แจ้งเตือน ออกจากระบบ' },
  ] },
]
// ลิงก์ไปแอปพี่น้อง (ล็อกอินบัญชีเดียวกัน)
export const MONEY_APP_URL = 'https://money-app-snowy-nu.vercel.app'

const isOn = (path, to) => (to === '/' ? path === '/' : path === to || path.startsWith(to + '/'))

export function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark" aria-hidden="true">✦</span>
      <span><b>ชีวิตของฉัน</b><small>PERSONAL LIFE</small></span>
    </div>
  )
}

// แถบข้างยุบได้ (ผู้ใช้ขอ ธ.ค. 2569): โหมดย่อเหลือแต่ไอคอน จำค่าไว้ใน localStorage 'life-side'
// ตั้ง data-side="mini" ที่ <html> ให้ CSS ปรับความกว้างคอลัมน์ของ .shell
const readMini = () => { try { return localStorage.getItem('life-side') === 'mini' } catch { return false } }
function applyMini(mini) {
  if (mini) document.documentElement.dataset.side = 'mini'
  else delete document.documentElement.dataset.side
}

export function Sidebar() {
  const path = usePath()
  const { profile, session, signOut } = useApp()
  const name = profile?.display_name || session?.user?.email?.split('@')[0] || ''
  const [mini, setMini] = useState(readMini)
  useEffect(() => { applyMini(mini) }, [mini])
  const toggle = () => { const v = !mini; setMini(v); try { localStorage.setItem('life-side', v ? 'mini' : 'full') } catch { /* ข้าม */ } }
  return (
    <aside className="side" aria-label="เมนูหลัก">
      <div className="side-top">
        <Brand />
        <button className="icon-btn side-toggle" onClick={toggle} aria-label={mini ? 'ขยายแถบเมนู' : 'ยุบแถบเมนู'} title={mini ? 'ขยายแถบเมนู' : 'ยุบแถบเมนู'} aria-expanded={!mini}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3" /><path d="M9.5 4.5v15" />{mini ? <path d="m13 10 2 2-2 2" /> : <path d="m16 10-2 2 2 2" />}</svg>
        </button>
      </div>
      <Link to="/new" className="btn primary block side-add" title="เพิ่มใหม่"><Icon.plus /> <span>เพิ่มใหม่</span></Link>
      <nav className="side-nav">
        {NAV_GROUPS.map((g) => (
          <div key={g.title} className="side-group">
            <div className="side-title">{g.title}</div>
            {g.items.map((it) => {
              const I = Icon[it.icon]
              return (
                <Link key={it.to} to={it.to} className={isOn(path, it.to) ? 'on' : ''} aria-current={isOn(path, it.to) ? 'page' : undefined} title={it.label}>
                  <I /><span>{it.label}</span>
                </Link>
              )
            })}
          </div>
        ))}
        <div className="side-group">
          <div className="side-title">แอปอื่น</div>
          <a href={MONEY_APP_URL} title="เงินของฉัน"><Icon.money /><span>เงินของฉัน</span></a>
        </div>
      </nav>
      <div className="side-user">
        <span className="avatar" aria-hidden="true">{(name[0] || '?').toUpperCase()}</span>
        <span className="grow"><b>{name}</b><small>{session?.user?.email}</small></span>
        <button className="icon-btn" onClick={signOut} aria-label="ออกจากระบบ" title="ออกจากระบบ"><Icon.logout /></button>
      </div>
    </aside>
  )
}

export function WebHeader() {
  const { profile } = useApp()
  const name = profile?.display_name || ''
  const h = new Date().getHours()
  const greet = h < 12 ? 'สวัสดีตอนเช้า' : h < 17 ? 'สวัสดีตอนบ่าย' : 'สวัสดีตอนเย็น'
  return (
    <header className="webhead">
      <div>
        <div className="sub">{monthLong(ymOf(todayISO()))}</div>
        <div className="webhead-hi">{greet}{name ? `, คุณ${name}` : ''}</div>
      </div>
      <div className="row">
        <a href={MONEY_APP_URL} className="btn ghost"><Icon.money /> เงินของฉัน</a>
        <Link to="/new" className="btn primary"><Icon.plus /> เพิ่มใหม่</Link>
      </div>
    </header>
  )
}

export function Nav() {
  const path = usePath()
  const on = (p) => (isOn(path, p) ? 'on' : '')
  return (
    <nav className="nav" aria-label="เมนูหลัก">
      <div className="nav-in">
        <Link to="/" className={on('/')}><span className="i"><Icon.home /></span>วันนี้</Link>
        <Link to="/goals" className={on('/goals')}><span className="i"><Icon.flag /></span>เป้าหมาย</Link>
        <Link to="/new" className="fab" aria-label="เพิ่มใหม่"><Icon.plus /></Link>
        <Link to="/plans" className={on('/plans') || on('/plan')}><span className="i"><Icon.plane /></span>แผน</Link>
        <Link to="/more" className={on('/more')}><span className="i"><Icon.menu /></span>เพิ่มเติม</Link>
      </div>
    </nav>
  )
}

export function TopBar({ title, back, right, sub }) {
  return (
    <div className="top">
      <div className="row">
        {back && <button className="back" onClick={() => (window.history.length > 1 ? window.history.back() : navigate('/'))} aria-label="กลับ">‹</button>}
        <div>
          {sub && <div className="sub">{sub}</div>}
          <h1>{title}</h1>
        </div>
      </div>
      {right}
    </div>
  )
}

export function Bar({ pct, color = 'var(--emerald)' }) {
  return (
    <div className="bar">
      <i style={{ width: `${Math.min(100, Math.max(0, pct * 100))}%`, background: color }} />
    </div>
  )
}

export function Empty({ icon = '🗒️', text, action }) {
  return (
    <div className="center">
      <div>
        <div style={{ fontSize: 40 }}>{icon}</div>
        <div style={{ margin: '8px 0 14px' }}>{text}</div>
        {action}
      </div>
    </div>
  )
}

// วงกลมคะแนน (SVG)
export function ScoreRing({ value, size = 132 }) {
  // ขนาดเส้น/ตัวเลขย่อตามขนาดวง (วงเล็กในกล่อง Bento)
  const w = size < 100 ? 8 : 12
  const r = size / 2 - w + 2
  const c = 2 * Math.PI * r
  return (
    <div className="ring" style={{ width: size, height: size, position: 'relative' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--ring-track)" strokeWidth={w} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--ring-fill)" strokeWidth={w} strokeLinecap="round"
          strokeDasharray={`${(c * value) / 100} ${c}`} />
      </svg>
      <div className="hnum" style={{ position: 'absolute', fontSize: Math.round(size * 0.29), fontWeight: 800, color: 'var(--ring-ink)' }}>{value}{size < 100 && <small style={{ fontSize: '0.5em' }}>%</small>}</div>
    </div>
  )
}

// ไอคอนหมวดหมู่สไตล์ Blueprint (ผู้ใช้เลือกจากตัวอย่าง 4 แบบแนว Digital Twin พ.ย. 2569)
// value = categories.icon ("i:<key>" หรือ emoji เดิม) · size: 'md' = กล่อง 42px ในรายการ, 'sm' = กล่องเล็กในชิป/ตาราง
export function CatIcon({ value, name, size = 'md', title }) {
  const key = iconKey(value, name)
  return (
    <span className={`cat-ic ${size}`} title={title ?? (key ? CAT_ICONS[key].label : undefined)} aria-hidden={title ? undefined : 'true'}>
      {key
        ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: CAT_ICONS[key].svg }} />
        : <span className="emo">{value}</span>}
      <i className="c1" /><i className="c2" /><i className="c3" /><i className="c4" />
    </span>
  )
}
