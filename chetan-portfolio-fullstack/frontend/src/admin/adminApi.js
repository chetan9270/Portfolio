import { request } from '../services/api'

// The token lives in sessionStorage: it is cleared when the tab closes, and it is
// never sent anywhere except to the backend's own admin endpoints.
const KEY = 'portfolio-admin-token'
export const tokenStore = {
  get: () => { try { return sessionStorage.getItem(KEY) } catch { return null } },
  set: (t) => { try { sessionStorage.setItem(KEY, t) } catch { /* private mode: user must sign in again */ } },
  clear: () => { try { sessionStorage.removeItem(KEY) } catch { /* ignore */ } },
}

// Remembers "you saved changes the chatbot has not learned yet" across page refreshes (this tab only).
const DIRTY_KEY = 'portfolio-admin-needs-reindex'
export const dirtyStore = {
  get: () => { try { return sessionStorage.getItem(DIRTY_KEY) === '1' } catch { return false } },
  set: (on) => { try { on ? sessionStorage.setItem(DIRTY_KEY, '1') : sessionStorage.removeItem(DIRTY_KEY) } catch { /* ignore */ } },
}

let onUnauthorized = () => {}
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn }

// Adds the token, and signs the user out cleanly if the server says it is no longer valid.
async function call(path, options = {}) {
  const token = tokenStore.get()
  try {
    return await request(path, { ...options, token })
  } catch (err) {
    if (err.status === 401 && token) { tokenStore.clear(); onUnauthorized() }
    throw err
  }
}

export const admin = {
  login: (email, password) => request('/admin/login', { method: 'POST', body: { email, password } }),
  register: (body) => call('/admin/register', { method: 'POST', body }), // first admin needs no token
  me: () => call('/admin/me'),

  list: (resource) => request(`/${resource}`),              // public GET endpoints
  create: (resource, body) => call(`/admin/${resource}`, { method: 'POST', body }),
  update: (resource, id, body) => call(`/admin/${resource}/${id}`, { method: 'PUT', body }),
  remove: (resource, id) => call(`/admin/${resource}/${id}`, { method: 'DELETE' }),

  profile: () => request('/profile'),
  updateProfile: (body) => call('/admin/profile', { method: 'PUT', body }),

  contacts: (page = 1) => call(`/admin/contacts?page=${page}`),
  reindex: (source = 'db') => call('/admin/knowledge/reindex', { method: 'POST', body: { source }, timeout: 180000 }),
}
