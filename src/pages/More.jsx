import { Link } from '../lib/router'
import { useApp } from '../lib/store'
import { Icon, MONEY_APP_URL, NAV_GROUPS, TopBar } from '../components/ui'

export default function More() {
  const { session, signOut } = useApp()
  // หน้าแรกอยู่ในแถบล่างแล้ว ไม่ต้องแสดงซ้ำ
  const groups = NAV_GROUPS.map((g) => ({ ...g, items: g.items.filter((it) => it.to !== '/') }))
  return (
    <>
      <TopBar title="เมนูทั้งหมด" />
      {groups.map((g) => (
        <section key={g.title} className="section">
          <div className="side-title dark">{g.title}</div>
          <div className="card menu">
            {g.items.map((it) => {
              const I = Icon[it.icon]
              return (
                <Link key={it.to} to={it.to}>
                  <span className="ico gold"><I /></span>
                  <span className="grow"><div style={{ fontWeight: 600 }}>{it.label}</div>{it.sub && <div className="sub">{it.sub}</div>}</span>
                  <span className="sub" aria-hidden="true">›</span>
                </Link>
              )
            })}
          </div>
        </section>
      ))}
      <section className="section">
        <div className="side-title dark">แอปอื่น (บัญชีเดียวกัน)</div>
        <div className="card menu">
          <a href={MONEY_APP_URL}><span className="ico gold"><Icon.money /></span><span className="grow"><div style={{ fontWeight: 600 }}>เงินของฉัน</div><div className="sub">รายรับ-รายจ่าย บัญชี หนี้ สถิติ</div></span><span className="sub" aria-hidden="true">›</span></a>
        </div>
      </section>
      <button className="btn danger block section" onClick={signOut}>ออกจากระบบ</button>
      <p className="sub" style={{ textAlign: 'center', marginTop: 12 }}>{session?.user?.email}</p>
    </>
  )
}
