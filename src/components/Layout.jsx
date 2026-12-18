import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Footer from './Footer'

function Tab({ to, children }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
          isActive ? 'bg-white/15 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
        }`
      }
    >
      {children}
    </NavLink>
  )
}

export default function Layout() {
  const { profile, user, isManager, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-white/10 bg-anthracite text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
          <NavLink to="/" className="flex items-center gap-2 font-semibold text-white">
            <img src="/favicon.svg" alt="" className="h-7 w-7" />
            AI Use-Case Tracker
          </NavLink>
          <nav className="flex flex-wrap gap-1">
            <Tab to="/">My use cases</Tab>
            {isManager && <Tab to="/review">Review</Tab>}
            {isManager && <Tab to="/dashboard">Dashboard</Tab>}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <div className="text-right text-sm leading-tight">
              <div className="font-medium text-white">{profile?.full_name || user?.email}</div>
              <div className="text-xs text-slate-400 capitalize">{profile?.role ?? 'employee'}</div>
            </div>
            <button onClick={handleLogout} className="btn-secondary">
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
