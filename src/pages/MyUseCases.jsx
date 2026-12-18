import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { formatDate, formatHours } from '../lib/format'
import StatusBadge from '../components/StatusBadge'
import Spinner from '../components/Spinner'
import ErrorMessage from '../components/ErrorMessage'

export default function MyUseCases() {
  const { user } = useAuth()
  const location = useLocation()
  const [useCases, setUseCases] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(location.state?.notice ?? '')

  useEffect(() => {
    // Filter by user_id so managers also see only their own here
    // (RLS already limits employees to their own rows).
    supabase
      .from('use_cases')
      .select('id, title, problem, ai_tool, hours_saved_per_week, status, manager_comment, created_at, departments(name)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setUseCases(data)
      })
  }, [user.id])

  async function handleDelete(uc) {
    if (!window.confirm(`Delete "${uc.title}"? This cannot be undone.`)) return
    setError('')
    const { error } = await supabase.from('use_cases').delete().eq('id', uc.id)
    if (error) return setError(error.message)
    setUseCases((list) => list.filter((x) => x.id !== uc.id))
    setNotice('Use case deleted.')
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-anthracite">My use cases</h1>
          <p className="mt-1 text-sm text-slate-400">The ways you use AI at work, newest first.</p>
        </div>
        <Link to="/use-cases/new" className="btn-primary">+ New use case</Link>
      </div>

      <div className="space-y-3">
        <ErrorMessage>{error}</ErrorMessage>
        {notice && (
          <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">{notice}</div>
        )}
      </div>

      {useCases === null && !error && <Spinner />}

      {useCases?.length === 0 && (
        <div className="card mt-4 px-6 py-16 text-center">
          <p className="font-medium">No use cases yet</p>
          <p className="mt-1 text-sm text-slate-500">Log the first way AI saves you time.</p>
          <Link to="/use-cases/new" className="btn-primary mt-5">+ New use case</Link>
        </div>
      )}

      {useCases?.length > 0 && (
        <ul className="mt-4 space-y-3">
          {useCases.map((uc) => (
            <li key={uc.id} className="card p-5" data-testid="use-case">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-slate-900">{uc.title}</h2>
                    <StatusBadge status={uc.status} />
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm whitespace-pre-line text-slate-600">{uc.problem}</p>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500">
                    <span><span className="text-slate-400">Tool</span> <b className="font-medium text-slate-700">{uc.ai_tool}</b></span>
                    <span><span className="text-slate-400">Saves</span> <b className="font-medium text-slate-700">{formatHours(uc.hours_saved_per_week)}/week</b></span>
                    <span><span className="text-slate-400">Department</span> <b className="font-medium text-slate-700">{uc.departments?.name ?? '—'}</b></span>
                    <span><span className="text-slate-400">Added</span> {formatDate(uc.created_at)}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link to={`/use-cases/${uc.id}/edit`} className="btn-secondary px-3 py-1.5">Edit</Link>
                  <button onClick={() => handleDelete(uc)} className="btn-danger px-3 py-1.5">Delete</button>
                </div>
              </div>
              {uc.manager_comment && (
                <div className="mt-4 rounded-lg border-l-4 border-indigo-300 bg-indigo-50/60 px-3 py-2 text-sm">
                  <span className="font-medium text-indigo-900">Manager comment: </span>
                  <span className="text-indigo-900/80">{uc.manager_comment}</span>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
