import { useEffect } from 'react'
import { AppProvider, useApp } from './lib/store'
import { usePath } from './lib/router'
import { schedule } from './lib/notify'
import { Nav, Sidebar, WebHeader } from './components/ui'
import Login from './pages/Login'
import ResetPassword from './pages/ResetPassword'
import Setup from './pages/Setup'
import Today from './pages/Today'
import Goals from './pages/Goals'
import Reminders from './pages/Reminders'
import Plans from './pages/Plans'
import Plan from './pages/Plan'
import New from './pages/New'
import More from './pages/More'
import Settings from './pages/Settings'
import Year from './pages/Year'
import Dates from './pages/Dates'
import Tasks from './pages/Tasks'
import Journal from './pages/Journal'
import Pets from './pages/Pets'
import Pet from './pages/Pet'

const ROUTES = {
  '/': Today, '/goals': Goals, '/reminders': Reminders, '/plans': Plans, '/year': Year, '/dates': Dates, '/tasks': Tasks, '/journal': Journal, '/pets': Pets, '/pet': Pet, '/plan': Plan, '/new': New, '/more': More, '/settings': Settings,
}

function Shell() {
  const { session, recovery, ready, error, refresh, reminders, logs } = useApp()
  const path = usePath().replace(/\/+$/, '') || '/'
  // ตั้งเวลาแจ้งเตือนของวันนี้ใหม่ทุกครั้งที่รายการ/การติ๊กเปลี่ยน
  useEffect(() => schedule(reminders, logs), [reminders, logs])
  if (session === undefined) return <div className="app bare"><div className="center">กำลังโหลด…</div></div>
  if (recovery) return <ResetPassword />
  if (session === null) return <Login />
  if (!ready) return <Setup />
  const Page = ROUTES[path] ?? Today
  const wide = ['/', '/goals', '/reminders', '/plans', '/plan', '/year', '/dates', '/tasks', '/journal', '/pets', '/pet'].includes(path)
  return (
    <div className="shell">
      <Sidebar />
      <div className="main">
        <WebHeader />
        <main className={`app ${wide ? 'wide' : ''}`} key={path + window.location.search}>
          {error && <div className="err" role="alert">โหลดข้อมูลไม่สำเร็จ: {error} <button className="chip" onClick={refresh}>ลองใหม่</button></div>}
          <Page />
        </main>
      </div>
      <Nav />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  )
}
