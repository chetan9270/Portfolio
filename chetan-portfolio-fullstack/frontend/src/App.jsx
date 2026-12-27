import { lazy, Suspense } from 'react'
import Site from './Site'
import { useAdminRoute } from './hooks/useAdminRoute'

// The admin panel is a separate chunk: visitors to the public site never download it.
const AdminApp = lazy(() => import('./admin/AdminApp'))

export default function App() {
  const isAdmin = useAdminRoute()
  if (!isAdmin) return <Site />
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center text-mute">Loading…</div>}>
      <AdminApp />
    </Suspense>
  )
}
