import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import UseCaseForm from '../components/UseCaseForm'

export default function NewUseCase() {
  const { user } = useAuth()
  const navigate = useNavigate()

  async function create(values) {
    // status starts as 'Idea' (DB default + trigger), never sent from here
    const { error } = await supabase.from('use_cases').insert({ ...values, user_id: user.id })
    if (error) return error.message
    navigate('/', { state: { notice: 'Use case created.' } })
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-anthracite">New use case</h1>
      <UseCaseForm submitLabel="Create use case" onSubmit={create} />
    </div>
  )
}
