import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AI_TOOLS } from '../config'
import { useDepartments } from '../lib/useDepartments'
import ErrorMessage from './ErrorMessage'

const EMPTY = { title: '', problem: '', ai_tool: AI_TOOLS[0], department_id: '', hours_saved_per_week: '' }

// Create/edit form. Only the fields an employee may change are here:
// status and manager_comment are managed by the manager (and the DB).
export default function UseCaseForm({ initial = EMPTY, submitLabel, onSubmit }) {
  const { departments, error: deptError } = useDepartments()
  const [values, setValues] = useState({
    title: initial.title ?? '',
    problem: initial.problem ?? '',
    ai_tool: initial.ai_tool ?? AI_TOOLS[0],
    department_id: initial.department_id ?? '',
    hours_saved_per_week: initial.hours_saved_per_week ?? '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const hours = Number(values.hours_saved_per_week)
    if (!values.title.trim() || !values.problem.trim()) return setError('Title and problem are required.')
    if (!values.department_id) return setError('Please choose a department.')
    if (values.hours_saved_per_week === '' || Number.isNaN(hours) || hours < 0)
      return setError('Hours saved per week must be a number, 0 or more.')

    setBusy(true)
    const err = await onSubmit({
      title: values.title.trim(),
      problem: values.problem.trim(),
      ai_tool: values.ai_tool,
      department_id: values.department_id,
      hours_saved_per_week: hours,
    })
    setBusy(false)
    if (err) setError(err)
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-5 p-6">
      <ErrorMessage>{error || deptError}</ErrorMessage>
      <div>
        <label className="label" htmlFor="title">Title *</label>
        <input id="title" className="input" required maxLength={200} value={values.title} onChange={set('title')}
          placeholder="e.g. Draft follow-up emails after sales calls" />
      </div>
      <div>
        <label className="label" htmlFor="problem">Problem it solves *</label>
        <textarea id="problem" className="input min-h-28" required rows={4} value={values.problem}
          onChange={set('problem')} placeholder="What took time before, and how does AI help?" />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="ai_tool">AI tool used</label>
          <select id="ai_tool" className="input" value={values.ai_tool} onChange={set('ai_tool')}>
            {AI_TOOLS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="department_id">Department</label>
          <select id="department_id" className="input" required value={values.department_id}
            onChange={set('department_id')}>
            <option value="" disabled>Choose…</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="hours">Hours saved per week</label>
          <input id="hours" type="number" min="0" step="0.5" required className="input"
            value={values.hours_saved_per_week} onChange={set('hours_saved_per_week')} placeholder="0" />
        </div>
      </div>
      <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
        <Link to="/" className="btn-secondary">Cancel</Link>
        <button type="submit" className="btn-primary" disabled={busy}>
          {busy ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  )
}
