import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { DEMO_MANAGER } from '../config'
import { LoginPage } from '@/components/ui/sign-in-page'
import Footer from '../components/Footer'

// Team working together at laptops (Unsplash, free to use)
const LOGIN_IMAGE =
  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1600&q=80'

export default function Login() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  // Changing the key re-mounts the form with new default values
  const [prefill, setPrefill] = useState({ key: 0, values: {} })

  const from = location.state?.from && location.state.from !== '/login' ? location.state.from : '/'
  if (session) return <Navigate to={from} replace />

  async function handleSubmit({ email, password }) {
    setError('')
    setBusy(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (error) return setError(error.message)
    navigate(from, { replace: true })
  }

  function useDemoManager() {
    setError('')
    setPrefill((p) => ({
      key: p.key + 1,
      values: { email: DEMO_MANAGER.email, password: DEMO_MANAGER.password },
    }))
  }

  return (
    <div className="flex min-h-screen flex-col">
      <LoginPage
        key={prefill.key}
        defaultValues={prefill.values}
        onSubmit={handleSubmit}
        error={error}
        busy={busy}
        busyLabel="Logging in…"
        title="Log in"
        submitLabel="Log in"
        signupPath="/signup"
        imageSrc={LOGIN_IMAGE}
        imageAlt="Colleagues working together at their laptops"
        showBackButton={false}
        showRememberMe={false}
        showForgotPassword={false}
        showSocialButtons={false}
      >
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <div className="mb-2 font-semibold">Demo manager account</div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
            <dt className="text-amber-700">Email</dt>
            <dd className="font-mono break-all select-all">{DEMO_MANAGER.email}</dd>
            <dt className="text-amber-700">Password</dt>
            <dd className="font-mono select-all">{DEMO_MANAGER.password}</dd>
          </dl>
          <button type="button" onClick={useDemoManager}
            className="mt-3 text-sm font-semibold text-amber-800 underline underline-offset-2 hover:text-amber-950">
            Fill in the demo manager login
          </button>
        </div>
      </LoginPage>
      <Footer />
    </div>
  )
}
