import { useCallback, useEffect, useState } from 'react'
import { productApi } from './api'
import { useAuth } from '../context/auth'

// Each result is tagged with the request it answers; until the current request
// resolves, `loading` is true. This avoids resetting state inside the effect.
export default function useProducts(maxlimit = 20) {
  const { token } = useAuth()
  const [version, setVersion] = useState(0)
  const [result, setResult] = useState({ key: null, data: [], error: '' })
  const key = `${token}|${maxlimit}|${version}`

  useEffect(() => {
    if (!token) return
    const ctrl = new AbortController()
    productApi
      .list(token, maxlimit, ctrl.signal)
      .then((data) => setResult({ key, data, error: '' }))
      .catch((err) => {
        if (err.name !== 'AbortError') setResult({ key, data: [], error: err.message })
      })
    return () => ctrl.abort()
  }, [token, maxlimit, key])

  const setProducts = useCallback(
    (update) => setResult((r) => ({ ...r, data: typeof update === 'function' ? update(r.data) : update })),
    [],
  )
  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const loading = result.key !== key

  return {
    products: loading ? [] : result.data,
    setProducts,
    loading,
    error: loading ? '' : result.error,
    reload,
  }
}
