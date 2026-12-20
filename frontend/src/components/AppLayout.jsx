import { useState } from 'react'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import ErrorMessage from './ErrorMessage'
import { getApiErrorMessage } from '../api/client'

export default function AppLayout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [error, setError] = useState('')

  async function handleSignOut() {
    setIsSigningOut(true)
    setError('')
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to log out. Please try again.'))
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/" aria-label="TaskFlow home">
          <span className="brand-mark" aria-hidden="true">T</span>
          <span>TaskFlow</span>
        </Link>
        <div className="topbar-user">
          <span className="user-email">{user.email}</span>
          <button
            className="button button-quiet"
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
          >
            {isSigningOut ? 'Signing out…' : 'Log out'}
          </button>
        </div>
      </header>
      <main className="main-content">
        <ErrorMessage message={error} />
        <Outlet />
      </main>
      <footer className="app-footer">A clearer way to move work forward.</footer>
    </div>
  )
}
