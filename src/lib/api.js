// Thin client for the backend_sece_ecom REST API.
// Override the base URL with VITE_API_URL in a .env file (e.g. http://localhost:3000).
export const API_URL = (
  import.meta.env.VITE_API_URL || 'https://backend-sece-ecom-prod.onrender.com'
).replace(/\/$/, '')

export class ApiError extends Error {
  constructor(status, message, errors = []) {
    super(message)
    this.status = status
    // backend validation errors: [{ location, path, message }]
    this.errors = errors
  }
}

let unauthorizedHandler = null
export function onUnauthorized(fn) {
  unauthorizedHandler = fn
}

export async function api(path, { method = 'GET', body, token, query, signal } = {}) {
  const url = new URL(API_URL + path)
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value != null) url.searchParams.set(key, value)
    }
  }

  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new ApiError(0, "Couldn't reach the server. Check your connection and try again.")
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    // an expired or invalid token on a protected route ends the session
    if (res.status === 401 && token) unauthorizedHandler?.()
    throw new ApiError(res.status, data?.msg || `Request failed (${res.status})`, data?.errors || [])
  }
  return data
}

export const authApi = {
  register: (body) => api('/api/register', { method: 'POST', body }),
  login: (body) => api('/api/login', { method: 'POST', body }),
}

export const productApi = {
  list: (token, maxlimit = 20, signal) => api('/products', { token, query: { maxlimit }, signal }),
  get: (token, id, signal) => api('/product', { token, query: { pid: id }, signal }),
  create: (token, body) => api('/products', { method: 'POST', token, body }),
  bulk: (token, items) => api('/bulkproducts', { method: 'POST', token, body: items }),
  update: (token, id, body) => api(`/product/${id}`, { method: 'PATCH', token, body }),
  remove: (token, id) => api(`/product/${id}`, { method: 'DELETE', token }),
}
