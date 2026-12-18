import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { DEMO_MANAGER } from '../config'
import AuthCard from '../components/AuthCard'
import ErrorMessage from '../components/ErrorMessage'

export default function Login() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const from = location.state?.from && location.state.from !== '/login' ? location.state.from : '/'
  if (session) return <Navigate to={from} replace />

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (error) return setError(error.message)
    navigate(from, { replace: true })
  }

  function useDemoManager() {
    setEmail(DEMO_MANAGER.email)
    setPassword(DEMO_MANAGER.password)
  }

  return (
    <AuthCard title="Log in" subtitle="Track how AI saves time at work">
      <form onSubmit={handleSubmit} className="card space-y-4 p-6">
        <ErrorMessage>{error}</ErrorMessage>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required autoComplete="email" className="input"
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" required autoComplete="current-password" className="input"
            value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>
        <p className="text-center text-sm text-slate-500">
          No account yet?{' '}
          <Link to="/signup" className="font-semibold text-indigo-600 hover:text-indigo-500">Sign up</Link>
        </p>
      </form>

      <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <div className="mb-2 font-semibold">Demo manager account</div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
          <dt className="text-amber-700">Email</dt>
          <dd className="font-mono select-all">{DEMO_MANAGER.email}</dd>
          <dt className="text-amber-700">Password</dt>
          <dd className="font-mono select-all">{DEMO_MANAGER.password}</dd>
        </dl>
        <button type="button" onClick={useDemoManager}
          className="mt-3 text-sm font-semibold text-amber-800 underline underline-offset-2 hover:text-amber-950">
          Fill in the demo manager login
        </button>
      </div>
    </AuthCard>
  )
}
