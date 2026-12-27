import { useEffect, useState } from 'react'
import { LogOut, ExternalLink } from 'lucide-react'
import { admin, tokenStore, dirtyStore, setUnauthorizedHandler } from './adminApi'
import Login from './Login'
import ResourceManager from './ResourceManager'
import ProfileForm from './ProfileForm'
import Messages from './Messages'
import KnowledgePanel from './KnowledgePanel'
import AccountPanel from './AccountPanel'

const TABS = [
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'profile', label: 'Profile' },
  { id: 'messages', label: 'Messages' },
  { id: 'knowledge', label: 'AI knowledge' },
  { id: 'account', label: 'Account' },
]
// Edits to these change what the chatbot should know.
const AI_SOURCES = new Set(['projects', 'skills', 'experience', 'certifications'])

export default function AdminApp() {
  const [token, setToken] = useState(tokenStore.get())
  const [notice, setNotice] = useState('')
  const [me, setMe] = useState(null)
  const [tab, setTab] = useState('projects')
  const [dirty, setDirtyState] = useState(dirtyStore.get)
  const setDirty = (on) => { dirtyStore.set(on); setDirtyState(on) }

  useEffect(() => {
    const prevTitle = document.title
    document.title = 'Admin | Chetan Bachhav'
    const robots = Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex' })
    document.head.appendChild(robots)
    setUnauthorizedHandler(() => { setToken(null); setMe(null); setTab('projects'); setNotice('Your session ended. Sign in again.') })
    return () => { document.title = prevTitle; robots.remove(); setUnauthorizedHandler(() => {}) }
  }, [])

  useEffect(() => {
    if (!token) return
    admin.me().then((r) => setMe(r.data)).catch(() => {})
  }, [token])

  if (!token) return <Login notice={notice} onSignedIn={(t) => { setNotice(''); setToken(t) }} />

  const signOut = () => { tokenStore.clear(); setToken(null); setMe(null); setTab('projects'); setNotice('') }
  const changed = (source) => AI_SOURCES.has(source) && setDirty(true)

  return (
    <div className="min-h-screen">
      <header className="glass sticky top-0 z-30">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-3">
          <p className="font-display text-lg font-semibold">Admin</p>
          <div className="flex items-center gap-2 text-sm">
            <a href="#home" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-mute hover:text-white">View site <ExternalLink size={14} aria-hidden /></a>
            <button onClick={signOut} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-mute hover:text-white"><LogOut size={14} aria-hidden />Sign out</button>
          </div>
        </div>
        <nav aria-label="Admin sections" className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-6 pb-2">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm transition ${tab === t.id ? 'bg-white/10 text-white' : 'text-mute hover:text-white'}`}>
              {t.label}{t.id === 'knowledge' && dirty && <span className="ml-2 inline-block h-2 w-2 rounded-full bg-amber-400" aria-label="needs re-indexing" />}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        {dirty && tab !== 'knowledge' && (
          <p className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4 text-sm text-amber-200">
            Saved. The chatbot still has the old information until you re-index.
            <button onClick={() => setTab('knowledge')} className="rounded-full border border-amber-400/50 px-4 py-1.5 font-medium hover:bg-amber-400/10">Go to AI knowledge</button>
          </p>
        )}
        {AI_SOURCES.has(tab) && <ResourceManager key={tab} resource={tab} onChanged={() => changed(tab)} />}
        {tab === 'profile' && <ProfileForm onChanged={() => {}} />}
        {tab === 'messages' && <Messages />}
        {tab === 'knowledge' && <KnowledgePanel dirty={dirty} onDone={() => setDirty(false)} />}
        {tab === 'account' && <AccountPanel me={me} />}
      </main>
    </div>
  )
}
