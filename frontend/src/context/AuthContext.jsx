import { createContext, useState, useEffect, useCallback } from 'react'
import { authAPI } from '../services/api'

export const AuthContext = createContext()

const getStoredToken = () => {
  const stored = localStorage.getItem('token')
  if (!stored || stored === 'undefined' || stored === 'null') return null
  return stored
}

const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(getStoredToken)
  const [user, setUser] = useState(() => (getStoredToken() ? getStoredUser() : null))

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => logout()
    window.addEventListener('auth:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized)
  }, [logout])

  // Validate any persisted token on initial load so stale/rotated tokens don't linger
  useEffect(() => {
    const initialToken = getStoredToken()
    if (!initialToken) return
    authAPI.getProfile().catch(() => {
      // 401 triggers auth:unauthorized via the Axios interceptor
    })
  }, [])

  const login = (userData, authToken) => {
    if (!authToken) return
    localStorage.setItem('token', authToken)
    localStorage.setItem('user', JSON.stringify(userData))
    setToken(authToken)
    setUser(userData)
  }

  const updateUser = (updatedUserData) => {
    const newUserData = { ...user, ...updatedUserData }
    localStorage.setItem('user', JSON.stringify(newUserData))
    setUser(newUserData)
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}
