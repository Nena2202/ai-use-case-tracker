import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import AuthCard from '../components/AuthCard'
import ErrorMessage from '../components/ErrorMessage'

export default function Signup() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  if (session) return <Navigate to="/" replace />

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setInfo('')
    setBusy(true)
    // full_name goes into user metadata; the on_auth_user_created trigger
    // copies it to profiles. The role is always 'employee' (set in the DB).
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { full_name: fullName.trim() } },
    })
    setBusy(false)
    if (error) return setError(error.message)
    if (data.session) navigate('/', { replace: true })
    else setInfo('Account created. Check your email to confirm it, then log in.')
  }

  return (
    <AuthCard title="Create your account" subtitle="New accounts start as employees">
      <form onSubmit={handleSubmit} className="card space-y-4 p-6">
        <ErrorMessage>{error}</ErrorMessage>
        {info && <div className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{info}</div>}
        <div>
          <label className="label" htmlFor="fullName">Full name</label>
          <input id="fullName" required autoComplete="name" className="input"
            value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required autoComplete="email" className="input"
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" required minLength={6} autoComplete="new-password" className="input"
            value={password} onChange={(e) => setPassword(e.target.value)} />
          <p className="mt-1 text-xs text-slate-500">At least 6 characters.</p>
        </div>
        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy ? 'Creating account…' : 'Sign up'}
        </button>
        <p className="text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-500">Log in</Link>
        </p>
      </form>
    </AuthCard>
  )
}
