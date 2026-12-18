import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useDepartments } from '../lib/useDepartments'
import Spinner from '../components/Spinner'
import ErrorMessage from '../components/ErrorMessage'

export default function Dashboard() {
  const { departments } = useDepartments()
  const [useCases, setUseCases] = useState(null)
  const [error, setError] = useState('')

  // Load every use case once (managers can read all rows via RLS);
  // all numbers are derived from this array in src/lib/stats.js.
  useEffect(() => {
    supabase
      .from('use_cases')
      .select('id, status, ai_tool, hours_saved_per_week, department_id, departments(name)')
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setUseCases(data)
      })
  }, [])

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">How much time AI saves the company. Hours count only use cases with status In use.</p>
      </div>
      <ErrorMessage>{error}</ErrorMessage>
      {useCases === null && !error && <Spinner />}
      {useCases && (
        <div className="space-y-6" data-departments={departments.length}>
          {/* cards are added with the new-dashboard-card skill */}
        </div>
      )}
    </div>
  )
}
