import { Navigate, Outlet } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import ErrorMessage from './ErrorMessage'
import Loading from './Loading'

export default function ProtectedRoute() {
  const { user, isLoading, error, refreshUser } = useAuth()

  if (isLoading) {
    return <main className="centered-page"><Loading label="Checking your session…" /></main>
  }

  if (error) {
    return (
      <main className="centered-page">
        <ErrorMessage message={error} onRetry={refreshUser} />
      </main>
    )
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />
}
