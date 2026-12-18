import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // undefined = not checked yet, null = logged out
  const [session, setSession] = useState(undefined)
  // profile of the user it was loaded for: { userId, data }
  const [loaded, setLoaded] = useState({ userId: null, data: null })
  const userId = session?.user?.id ?? null

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  // Load the profile (name + role) whenever the logged-in user changes.
  // The role only decides which pages are shown; the database enforces it.
  useEffect(() => {
    if (!userId) return
    let cancelled = false
    supabase
      .from('profiles')
      .select('id, full_name, role, department_id')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) console.error('Could not load profile', error)
        if (!cancelled) setLoaded({ userId, data: data ?? null })
      })
    return () => {
      cancelled = true
    }
  }, [userId])

  const profile = userId && loaded.userId === userId ? loaded.data : null
  const loading = session === undefined || (userId !== null && loaded.userId !== userId)

  const value = {
    session: session ?? null,
    user: session?.user ?? null,
    profile,
    isManager: profile?.role === 'manager',
    loading,
    signOut: () => supabase.auth.signOut(),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
