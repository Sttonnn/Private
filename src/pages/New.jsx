import { Icon, TopBar } from '../components/ui'
import { Link } from '../lib/router'

// ปุ่ม + : เลือกว่าจะเพิ่มอะไร
const OPTIONS = [
  ['/goals', 'flag', 'เป้าหมายประจำปี', 'ตั้งเป้าใหม่ของปีนี้'],
  ['/reminders', 'bell', 'แจ้งเตือนประจำวัน', 'สิ่งที่ต้องทำทุกวัน/บางวัน'],
  ['/plans', 'plane', 'วันหยุด / แผน', 'สร้างแผน แล้วแนบเอกสาร ลิงก์ เช็กลิสต์'],
]
export default function New() {
  return (
    <>
      <TopBar title="เพิ่มใหม่" back />
      <div className="card menu">
        {OPTIONS.map(([to, ic, label, sub]) => {
          const I = Icon[ic]
          return (
            <Link key={to} to={to}>
              <span className="ico gold"><I /></span>
              <span className="grow"><div style={{ fontWeight: 600 }}>{label}</div><div className="sub">{sub}</div></span>
              <span className="sub" aria-hidden="true">›</span>
            </Link>
          )
        })}
      </div>
    </>
  )
}
