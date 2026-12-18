import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import UseCaseForm from '../components/UseCaseForm'
import StatusBadge from '../components/StatusBadge'
import Spinner from '../components/Spinner'

export default function EditUseCase() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [useCase, setUseCase] = useState(undefined)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    supabase
      .from('use_cases')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) setLoadError(error.message)
        setUseCase(data ?? null)
      })
  }, [id, user.id])

  async function save(values) {
    const { error } = await supabase.from('use_cases').update(values).eq('id', id)
    if (error) return error.message
    navigate('/', { state: { notice: 'Use case updated.' } })
  }

  if (useCase === undefined) return <Spinner />
  if (!useCase)
    return (
      <div className="card mx-auto max-w-3xl p-8 text-center">
        <p className="font-medium">{loadError || 'Use case not found, or it is not yours to edit.'}</p>
        <Link to="/" className="mt-4 inline-block font-semibold text-indigo-600">Back to my use cases</Link>
      </div>
    )

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-anthracite">Edit use case</h1>
        <StatusBadge status={useCase.status} />
      </div>
      {useCase.manager_comment && (
        <div className="mb-4 rounded-lg border-l-4 border-indigo-300 bg-indigo-50 px-3 py-2 text-sm text-indigo-900">
          <span className="font-medium">Manager comment: </span>{useCase.manager_comment}
        </div>
      )}
      <UseCaseForm initial={useCase} submitLabel="Save changes" onSubmit={save} />
      <p className="mt-3 text-xs text-slate-400">The status and the manager comment are set by a manager.</p>
    </div>
  )
}
