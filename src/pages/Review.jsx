import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { STATUSES } from '../config'
import { useDepartments } from '../lib/useDepartments'
import ReviewItem from '../components/ReviewItem'
import Spinner from '../components/Spinner'
import ErrorMessage from '../components/ErrorMessage'

export default function Review() {
  const { departments } = useDepartments()
  // Filters live in the URL, so they survive a refresh: /review?status=Idea&department=<id>
  const [params, setParams] = useSearchParams()
  const status = params.get('status') ?? ''
  const department = params.get('department') ?? ''
  const [result, setResult] = useState({ key: null, rows: [], error: '' })
  const key = `${status}|${department}`

  useEffect(() => {
    let query = supabase
      .from('use_cases')
      .select('id, user_id, title, problem, ai_tool, department_id, hours_saved_per_week, status, manager_comment, created_at, updated_at, departments(name), profiles(full_name)')
      .order('created_at', { ascending: false })
    if (status) query = query.eq('status', status)
    if (department) query = query.eq('department_id', department)
    let cancelled = false
    query.then(({ data, error }) => {
      if (!cancelled) setResult({ key, rows: data ?? [], error: error?.message ?? '' })
    })
    return () => {
      cancelled = true
    }
  }, [status, department, key])

  function setFilter(name, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true })
  }

  function handleSaved(updated) {
    setResult((r) => ({
      ...r,
      // drop the row if it no longer matches the status filter
      rows: r.rows
        .map((row) => (row.id === updated.id ? updated : row))
        .filter((row) => !status || row.status === status),
    }))
  }

  const loading = result.key !== key

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-anthracite">Review use cases</h1>
        <p className="mt-1 text-sm text-slate-400">All use cases from all employees. Set a status and leave a comment.</p>
      </div>

      <div className="card mb-4 flex flex-wrap items-end gap-4 p-4">
        <div className="w-44">
          <label className="label" htmlFor="filter-status">Status</label>
          <select id="filter-status" className="input" value={status} onChange={(e) => setFilter('status', e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="w-52">
          <label className="label" htmlFor="filter-department">Department</label>
          <select id="filter-department" className="input" value={department}
            onChange={(e) => setFilter('department', e.target.value)}>
            <option value="">All departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
        {(status || department) && (
          <button className="btn-secondary" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
        )}
        <div className="ml-auto text-sm text-slate-500">
          {!loading && `${result.rows.length} use case${result.rows.length === 1 ? '' : 's'}`}
        </div>
      </div>

      <ErrorMessage>{result.error}</ErrorMessage>
      {loading && <Spinner />}
      {!loading && result.rows.length === 0 && !result.error && (
        <div className="card px-6 py-16 text-center text-sm text-slate-500">No use cases match these filters.</div>
      )}
      {!loading && (
        <ul className="space-y-3">
          {result.rows.map((uc) => (
            <ReviewItem key={uc.id} useCase={uc} onSaved={handleSaved} />
          ))}
        </ul>
      )}
    </div>
  )
}
