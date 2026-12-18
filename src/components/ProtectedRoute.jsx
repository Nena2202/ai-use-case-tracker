import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Spinner from './Spinner'

// Sends logged-out visitors to /login. With requireManager, sends
// employees back to their own list. (UX only: RLS is the real guard.)
export default function ProtectedRoute({ requireManager = false }) {
  const { session, isManager, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Spinner />
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (requireManager && !isManager) return <Navigate to="/" replace />
  return <Outlet />
}
