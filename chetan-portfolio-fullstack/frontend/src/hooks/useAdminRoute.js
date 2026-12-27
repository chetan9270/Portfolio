import { useSyncExternalStore } from 'react'

// The admin panel lives at  /#/admin  (a hash route works on any static host without server rewrites).
// Ordinary section links such as #projects are not admin routes.
const subscribe = (cb) => { addEventListener('hashchange', cb); return () => removeEventListener('hashchange', cb) }
const snapshot = () => location.hash.startsWith('#/admin')

export const useAdminRoute = () => useSyncExternalStore(subscribe, snapshot, () => false)
