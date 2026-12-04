import { Link } from '../lib/router'

// เกาะลอยฟ้า 3 มิติ (หน้าแรก) — แบบ C "Digital Twin เข้าชุด Clay" ที่ผู้ใช้เลือก ธ.ค. 2569
// โมเดลไอโซเมตริกวาดด้วย SVG ล้วน: ตึกแต่ละหลัง = เป้าหมายแต่ละด้าน (สูงตามความคืบหน้า), บ้าน + ต้นไม้,
// เครื่องบินบินตามเส้นประเมื่อมีทริปที่กำลังจะถึง · ป้ายข้อมูลรอบเกาะกดเข้าหน้าของมันได้
const C30 = Math.cos(Math.PI / 6)
const OX = 165, OY = 132
const P = (x, y, z) => [OX + (x - y) * C30, OY + (x + y) * 0.5 - z]
const pts = (a) => a.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')

// กล่องไอโซเมตริก: สี [บน, ซ้าย, ขวา]
function Box({ x, y, z, w, d, h, c, stroke }) {
  const A = P(x, y, z + h), B = P(x + w, y, z + h), C = P(x + w, y + d, z + h), D = P(x, y + d, z + h)
  const E = P(x + w, y, z), F = P(x + w, y + d, z), G = P(x, y + d, z)
  const s = stroke ? { stroke, strokeWidth: 0.8 } : {}
  return (
    <g {...s}>
      <polygon points={pts([D, C, F, G])} fill={c[1]} />
      <polygon points={pts([B, C, F, E])} fill={c[2]} />
      <polygon points={pts([A, B, C, D])} fill={c[0]} />
    </g>
  )
}

// สีตึกตามด้านของชีวิต
const AREA_COLORS = {
  health: ['#a7f3d0', '#6ee7b7', '#34d399'], money: ['#bfdbfe', '#93c5fd', '#60a5fa'], career: ['#ddd6fe', '#c4b5fd', '#a78bfa'],
  learning: ['#fde68a', '#fcd34d', '#f59e0b'], family: ['#fbcfe8', '#f9a8d4', '#f472b6'], travel: ['#bae6fd', '#7dd3fc', '#38bdf8'],
  mind: ['#fed7aa', '#fdba74', '#fb923c'], other: ['#e5e7eb', '#d1d5db', '#9ca3af'],
}
// ตำแหน่งตึก 3 หลังบนเกาะ (หลังซ้าย, หลังขวา, หน้าซ้าย)
const SPOTS = [[14, 14, 34], [62, 14, 30], [14, 70, 30]]

/**
 * buildings: [{ area, label, pct }] สูงสุด 3 หลัง · plane: true = มีทริปกำลังมา
 * pins: [{ to, k, v, pos: 'tl'|'tr'|'ml'|'br'|'bl', accent }]
 */
export default function Island({ buildings, plane, pins }) {
  const bs = buildings.slice(0, 3)
  return (
    <div className="island">
      <svg viewBox="0 0 330 300" role="img" aria-label="เกาะจำลองชีวิต: ตึกสูงตามความคืบหน้าเป้าหมายแต่ละด้าน">
        <defs>
          <linearGradient id="isl-grass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#bbf7d0" /><stop offset="1" stopColor="#4ade80" /></linearGradient>
          <filter id="isl-sh" x="-20%" y="-20%" width="140%" height="170%"><feDropShadow dx="0" dy="18" stdDeviation="12" floodColor="#5b21b6" floodOpacity=".22" /></filter>
        </defs>
        {plane && (
          <g>
            <path d="M36 74 C 100 22, 200 22, 274 44" fill="none" stroke="#a78bfa" strokeWidth="2" strokeDasharray="4 6" />
            <text x="262" y="52" fontSize="26">✈️</text>
          </g>
        )}
        <g filter="url(#isl-sh)">
          {/* ตัวเกาะ: ชั้นดิน + หญ้า */}
          <Box x={0} y={0} z={-34} w={150} d={150} h={30} c={['#fde68a', '#d6a46b', '#b7834f']} />
          <Box x={0} y={0} z={-4} w={150} d={150} h={10} c={['url(#isl-grass)', '#86efac', '#4ade80']} />
          {/* ตึกเป้าหมาย: สูง 14–70 ตามความคืบหน้า */}
          {bs.map((b, i) => {
            const [x, y, w] = SPOTS[i]
            return <Box key={i} x={x} y={y} z={6} w={w} d={w} h={14 + 56 * Math.min(1, Math.max(0, b.pct))} c={AREA_COLORS[b.area] || AREA_COLORS.other} stroke="#fff" />
          })}
          {/* บ้าน */}
          <Box x={96} y={80} z={6} w={36} d={36} h={22} c={['#ffffff', '#fef3c7', '#fde68a']} />
          <polygon points={pts([P(96, 98, 28), P(114, 98, 46), P(132, 98, 28)])} fill="#fb7185" />
          <polygon points={pts([P(132, 98, 28), P(114, 98, 46), P(114, 116, 46), P(132, 116, 28)])} fill="#e11d48" />
        </g>
        {/* ต้นไม้ */}
        {[[70, 124], [56, 104], [124, 40]].map(([x, y], i) => {
          const [bx, by] = P(x, y, 6)
          return (
            <g key={i}>
              <rect x={bx - 2} y={by - 14} width="4" height="14" fill="#a16207" />
              <circle cx={bx} cy={by - 22} r="12" fill="#22c55e" />
              <circle cx={bx - 4} cy={by - 26} r="5" fill="#86efac" />
            </g>
          )
        })}
        {/* ป้ายชื่อบนหลังคาตึก */}
        {bs.map((b, i) => {
          const [x, y, w] = SPOTS[i]
          const [tx, ty] = P(x + w / 2, y + w / 2, 6 + 14 + 56 * Math.min(1, Math.max(0, b.pct)) + 10)
          return <text key={i} x={tx} y={ty} textAnchor="middle" className="isl-tag">{b.label} {Math.round(b.pct * 100)}%</text>
        })}
      </svg>
      {pins.map((p, i) => (
        <Link key={i} to={p.to} className={`isl-pin ${p.pos} ${p.accent ? 'acc' : ''}`}>
          <span>{p.k}</span><b>{p.v}</b>
        </Link>
      ))}
    </div>
  )
}
