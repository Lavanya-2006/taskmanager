import { useCallback, useEffect, useMemo, useState } from 'react'
import * as authApi from '../api/auth'
import { getApiErrorMessage } from '../api/client'
import AuthContext from './auth-context'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let isActive = true
    authApi.getCurrentUser()
      .then((currentUser) => {
        if (!isActive) return
        setUser(currentUser)
        setError('')
      })
      .catch((requestError) => {
        if (!isActive) return
        if (requestError.response?.status === 401) {
          setUser(null)
          setError('')
        } else {
          setError(getApiErrorMessage(requestError, 'Unable to reach the TaskFlow API.'))
        }
      })
      .finally(() => {
        if (isActive) setIsLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [refreshKey])

  const refreshUser = useCallback(() => {
    setError('')
    setIsLoading(true)
    setRefreshKey((current) => current + 1)
  }, [])

  const signIn = useCallback(async (credentials) => {
    const authenticatedUser = await authApi.login(credentials)
    setUser(authenticatedUser)
    setError('')
    return authenticatedUser
  }, [])

  const signUp = useCallback(async (credentials) => {
    const authenticatedUser = await authApi.register(credentials)
    setUser(authenticatedUser)
    setError('')
    return authenticatedUser
  }, [])

  const signOut = useCallback(async () => {
    await authApi.logout()
    setUser(null)
    setError('')
  }, [])

  const value = useMemo(() => ({
    user,
    isLoading,
    error,
    refreshUser,
    signIn,
    signUp,
    signOut,
  }), [user, isLoading, error, refreshUser, signIn, signUp, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
