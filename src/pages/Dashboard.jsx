import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useDepartments } from '../lib/useDepartments'
import { countByStatus, hoursByDepartment, toolUsage, totalHoursInUse, IN_USE } from '../lib/stats'
import { formatHours } from '../lib/format'
import StatCard from '../components/StatCard'
import BreakdownTable from '../components/BreakdownTable'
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
        <h1 className="text-2xl font-bold tracking-tight text-anthracite">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-400">How much time AI saves the company. Hours count only use cases with status In use.</p>
      </div>
      <ErrorMessage>{error}</ErrorMessage>
      {useCases === null && !error && <Spinner />}
      {useCases && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard accent label="Hours saved per week" value={formatHours(totalHoursInUse(useCases))}
              hint="Use cases with status In use" />
            <StatCard label="Use cases in use" value={countByStatus(useCases).find((s) => s.label === IN_USE).value}
              hint={`of ${useCases.length} logged in total`} />
            <StatCard label="Total use cases" value={useCases.length} hint="All statuses" />
            <StatCard label="Departments using AI"
              value={new Set(useCases.map((uc) => uc.department_id).filter(Boolean)).size}
              hint={`of ${departments.length} departments`} />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <BreakdownTable title="Use cases per status" labelHeader="Status" valueLabel="Use cases"
              rows={countByStatus(useCases)} />
            <BreakdownTable title="Most used AI tools" hint="Number of use cases per tool (all statuses)"
              labelHeader="AI tool" extraLabel="Hours/week in use" valueLabel="Use cases"
              rows={toolUsage(useCases).map((r) => ({ ...r, extra: formatHours(r.extra) }))} />
          </div>
          <BreakdownTable title="Hours saved per week by department" hint="Only use cases with status In use"
            labelHeader="Department" extraLabel="Use cases (all)" valueLabel="Hours/week"
            rows={hoursByDepartment(useCases, departments)} format={formatHours} />
        </div>
      )}
    </div>
  )
}
