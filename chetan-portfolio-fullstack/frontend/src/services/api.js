const BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '')

export const paths = {
  chat: import.meta.env.VITE_CHAT_PATH || '/chat',
  contact: import.meta.env.VITE_CONTACT_PATH || '/contact',
  recruiter: '/chat/recruiter',
  recommend: '/chat/recommend',
  project: '/chat/project',
  profile: '/profile',
  projects: '/projects',
  skills: '/skills',
  experience: '/experience',
  certifications: '/certifications',
}

// Every failed request becomes an ApiError with a message that is safe to show to visitors.
export class ApiError extends Error {
  constructor(message, { status = 0, errors = [] } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors // [{ field, message }] from backend validation
  }
}

const DEFAULT_TIMEOUT_MS = 45000 // the backend gives the AI up to 25s, plus retrieval

function withTimeout(signal, ms) {
  const timeout = AbortSignal.timeout(ms)
  if (!signal) return timeout
  return typeof AbortSignal.any === 'function' ? AbortSignal.any([signal, timeout]) : signal
}

function messageFor(status, data) {
  if (status === 400) return data.errors?.[0]?.message || data.message || 'Some of the information you sent is not valid.'
  if (status === 429) return data.message || 'Too many requests. Wait a minute and try again.'
  if ([404, 502, 503, 504].includes(status) && data.message) return data.message
  if (status >= 500) return 'Something went wrong on the server. Try again in a moment.'
  return data.message || data.error || `Request failed (${status}).`
}

export async function request(path, { method = 'GET', body, signal, timeout = DEFAULT_TIMEOUT_MS, token } = {}) {
  let res
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: withTimeout(signal, timeout),
    })
  } catch (err) {
    if (signal?.aborted) throw err // the caller cancelled on purpose; let it handle that
    if (err.name === 'TimeoutError' || err.name === 'AbortError') {
      throw new ApiError('The server took too long to respond. Try again in a moment.')
    }
    throw new ApiError("Can't reach the server. Check your connection and try again.")
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(messageFor(res.status, data), { status: res.status, errors: data.errors })
  return data
}

export const get = (path, signal, timeout) => request(path, { signal, timeout })
export const post = (path, body, signal) => request(path, { method: 'POST', body, signal })
