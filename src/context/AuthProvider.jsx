import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './auth'
import { useToast } from './toast'
import { onUnauthorized } from '../lib/api'

const STORAGE_KEY = 'token'

// JWT payload from the backend: { sub, useremail, role, exp, aud }
function decode(token) {
  if (!token) return null
  try {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const p = JSON.parse(atob(part))
    if (p.exp && p.exp * 1000 <= Date.now()) return null
    return { id: p.sub, email: p.useremail, role: p.role, exp: p.exp }
  } catch {
    return null
  }
}

function readToken() {
  try {
    const t = localStorage.getItem(STORAGE_KEY)
    return decode(t) ? t : null
  } catch {
    return null
  }
}

export default function AuthProvider({ children }) {
  const toast = useToast()
  const [token, setToken] = useState(readToken)
  const user = useMemo(() => decode(token), [token])

  const login = useCallback((newToken) => {
    try {
      localStorage.setItem(STORAGE_KEY, newToken)
    } catch {
      /* storage unavailable: keep the session in memory only */
    }
    setToken(newToken)
  }, [])

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }
    setToken(null)
  }, [])

  useEffect(() => {
    onUnauthorized(() => {
      logout()
      toast('Your session has ended. Log in again to continue.', 'warning')
    })
    return () => onUnauthorized(null)
  }, [logout, toast])

  // log out automatically when the token expires
  useEffect(() => {
    if (!user?.exp) return
    const ms = user.exp * 1000 - Date.now()
    if (ms > 2 ** 31 - 1) return // longer than setTimeout allows; checked again on reload
    const id = setTimeout(logout, ms)
    return () => clearTimeout(id)
  }, [user, logout])

  const value = useMemo(
    () => ({
      token: user ? token : null,
      user,
      canSell: user?.role === 'seller' || user?.role === 'admin',
      login,
      logout,
    }),
    [token, user, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
