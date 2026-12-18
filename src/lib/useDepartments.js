import { useEffect, useState } from 'react'
import { supabase } from './supabase'

// Departments for dropdowns and filters, loaded from the database
export function useDepartments() {
  const [departments, setDepartments] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    supabase
      .from('departments')
      .select('id, name')
      .order('name')
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setDepartments(data)
      })
  }, [])

  return { departments, error }
}
