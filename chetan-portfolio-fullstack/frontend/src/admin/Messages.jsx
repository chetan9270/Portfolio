import { useEffect, useState } from 'react'
import { admin } from './adminApi'
import { ghostBtn } from './fields'

export default function Messages() {
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setData(null)
    admin.contacts(page).then((r) => { setData(r.data); setError('') }).catch((e) => setError(e.message))
  }, [page])

  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1
  return (
    <div>
      <h2 className="mb-6 font-display text-2xl font-semibold">Messages from the contact form</h2>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      {!data && !error && <p className="text-mute">Loading…</p>}
      {data?.items.length === 0 && <p className="rounded-2xl border border-dashed border-line p-8 text-center text-mute">No messages yet.</p>}
      <ul className="space-y-3">
        {data?.items.map((m) => (
          <li key={m._id} className="rounded-2xl border border-line bg-panel p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-medium">{m.name} <a href={`mailto:${m.email}`} className="text-sm font-normal text-volt hover:underline">{m.email}</a></p>
              <p className="text-xs text-mute">{new Date(m.createdAt).toLocaleString()}</p>
            </div>
            {m.subject && <p className="mt-1 text-sm text-white/80">{m.subject}</p>}
            <p className="mt-3 whitespace-pre-wrap text-sm text-white/70">{m.message}</p>
            <p className="mt-3 text-xs text-mute">{m.emailNotificationSent ? 'You were notified by email.' : 'No email notification was sent (SMTP is not set up, or sending failed).'}</p>
          </li>
        ))}
      </ul>
      {data && data.total > data.limit && (
        <div className="mt-6 flex items-center gap-3">
          <button onClick={() => setPage((p) => p - 1)} disabled={page <= 1} className={ghostBtn}>Newer</button>
          <span className="text-sm text-mute">Page {page} of {pages}</span>
          <button onClick={() => setPage((p) => p + 1)} disabled={page >= pages} className={ghostBtn}>Older</button>
        </div>
      )}
    </div>
  )
}
