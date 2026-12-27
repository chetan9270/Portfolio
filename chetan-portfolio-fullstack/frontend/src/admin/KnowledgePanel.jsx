import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { admin } from './adminApi'
import { primaryBtn } from './fields'

export default function KnowledgePanel({ dirty, onDone }) {
  const [state, setState] = useState({ phase: 'idle' })

  async function run() {
    setState({ phase: 'running' })
    try { const r = await admin.reindex('db'); setState({ phase: 'done', result: r.data }); onDone() }
    catch (e) { setState({ phase: 'error', error: e.message }) }
  }

  return (
    <div className="max-w-2xl">
      <h2 className="font-display text-2xl font-semibold">AI knowledge</h2>
      <p className="mt-3 text-white/80">The chatbot answers from a separate searchable copy of your portfolio. After you change projects, skills, experience or certifications, re-index so it learns the changes. Until then it still answers with the old data.</p>
      {dirty && <p className="mt-4 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4 text-sm text-amber-200">You have saved changes that the chatbot does not know about yet.</p>}
      <ul className="mt-5 list-disc space-y-1.5 pl-5 text-sm text-mute">
        <li>Projects, skills, experience and certifications are read from the database (what you edit here).</li>
        <li>Personal information, education and achievements come from the <code className="text-white/80">knowledge-base</code> JSON files in the backend. Edit those in code, then run <code className="text-white/80">npm run ingest</code>.</li>
        <li>Re-indexing takes up to a minute and uses a little of your Gemini embedding quota.</li>
      </ul>
      <button onClick={run} disabled={state.phase === 'running'} className={`${primaryBtn} mt-6`}><RefreshCw size={16} className={state.phase === 'running' ? 'animate-spin' : ''} aria-hidden />{state.phase === 'running' ? 'Re-indexing…' : 'Re-index AI knowledge'}</button>
      <div aria-live="polite" className="mt-5">
        {state.phase === 'done' && <p className="text-sm text-emerald-400">Done. The chatbot now knows {state.result.chunks} pieces of information.</p>}
        {state.phase === 'error' && <p role="alert" className="text-sm text-red-400">Re-indexing failed: {state.error}</p>}
      </div>
    </div>
  )
}
