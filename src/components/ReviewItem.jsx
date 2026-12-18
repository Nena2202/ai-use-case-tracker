import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { STATUSES } from '../config'
import { formatDate, formatHours } from '../lib/format'
import StatusBadge from './StatusBadge'

// One use case in the manager review list, with status + comment editor
export default function ReviewItem({ useCase, onSaved }) {
  const [status, setStatus] = useState(useCase.status)
  const [comment, setComment] = useState(useCase.manager_comment ?? '')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)

  const dirty = status !== useCase.status || comment.trim() !== (useCase.manager_comment ?? '')

  async function save() {
    setBusy(true)
    setMessage(null)
    const { data, error } = await supabase
      .from('use_cases')
      .update({ status, manager_comment: comment.trim() || null })
      .eq('id', useCase.id)
      .select('status, manager_comment, updated_at')
      .single()
    setBusy(false)
    if (error) return setMessage({ type: 'error', text: error.message })
    setComment(data.manager_comment ?? '')
    onSaved({ ...useCase, ...data })
    setMessage({ type: 'ok', text: 'Saved' })
  }

  return (
    <li className="card p-5" data-testid="review-item">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold text-slate-900">{useCase.title}</h2>
            <StatusBadge status={useCase.status} />
          </div>
          <div className="mt-1 text-sm text-slate-500">
            by <b className="font-medium text-slate-700">{useCase.profiles?.full_name || 'Unknown'}</b>
            {' · '}{useCase.departments?.name ?? 'No department'}{' · '}{formatDate(useCase.created_at)}
          </div>
          <p className="mt-2 text-sm whitespace-pre-line text-slate-600">{useCase.problem}</p>
        </div>
        <div className="flex gap-6 text-right text-sm">
          <div>
            <div className="text-xs text-slate-400">AI tool</div>
            <div className="font-semibold text-slate-800">{useCase.ai_tool}</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Saves / week</div>
            <div className="font-semibold text-slate-800">{formatHours(useCase.hours_saved_per_week)}</div>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-[10rem_1fr_auto] sm:items-end">
        <div>
          <label className="label" htmlFor={`status-${useCase.id}`}>Status</label>
          <select id={`status-${useCase.id}`} className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor={`comment-${useCase.id}`}>Manager comment</label>
          <input id={`comment-${useCase.id}`} className="input" maxLength={1000} value={comment}
            onChange={(e) => setComment(e.target.value)} placeholder="Optional short comment for the employee" />
        </div>
        <div className="flex items-center gap-3">
          <button type="button" className="btn-primary" onClick={save} disabled={busy || !dirty}>
            {busy ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
      {message && (
        <p className={`mt-2 text-sm ${message.type === 'error' ? 'text-red-600' : 'text-green-600'}`} role="status">
          {message.text}
        </p>
      )}
    </li>
  )
}
