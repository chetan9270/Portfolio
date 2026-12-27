import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Bot, X, Send, Trash2 } from 'lucide-react'
import { sendChatMessage, getRecruiterOverview, recommendProjects } from '../../services/chatService'
import FormattedText from './FormattedText'

const WELCOME = { role: 'assistant', text: "Hey! I'm Chetan's AI portfolio assistant. Ask me about his projects, technical skills, learning journey, or development experience." }
const SUGGESTIONS = [
  { label: 'What AI projects has Chetan built?' },
  { label: 'Explain the Mental Health Predictor project.' },
  { label: 'What technologies does he work with?' },
  { label: 'What is his experience with Generative AI?' },
  { label: 'What is his current learning focus?' },
  { label: 'How can I contact him?' },
  { label: 'Give me a recruiter-friendly overview.', kind: 'recruiter' },
  { label: 'Recommend projects for Generative AI.', kind: 'recommend', interests: 'Generative AI' },
]
const LANGUAGES = [{ code: 'en', short: 'EN', name: 'English' }, { code: 'hi', short: 'हिं', name: 'Hindi' }]

// Internal knowledge-base entries are useful for answers but meaningless to visitors.
const HIDDEN_SOURCE_TYPES = new Set(['coverage', 'project_overview'])
const sourceTitles = (sources = []) => [...new Set(sources.filter((s) => !HIDDEN_SOURCE_TYPES.has(s.type)).map((s) => s.title))].slice(0, 3)

function Message({ m }) {
  const user = m.role === 'user'
  const titles = sourceTitles(m.sources)
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex flex-col ${user ? 'items-end' : 'items-start'}`}>
      <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${user ? 'whitespace-pre-wrap rounded-br-md bg-volt text-white' : m.error ? 'rounded-bl-md border border-red-500/40 bg-red-500/10 text-red-200' : 'rounded-bl-md bg-white/[.07]'}`}>
        {user || m.error ? m.text : <FormattedText text={m.text} />}
      </div>
      {titles.length > 0 && <p className="mt-1 max-w-[85%] px-1 text-[11px] text-mute">From the portfolio: {titles.join(', ')}</p>}
    </motion.div>
  )
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState([WELCOME])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [language, setLanguage] = useState('en')
  const end = useRef(null)
  const inputRef = useRef(null)
  const sessionId = useRef(null) // assigned by the server on the first reply; enables follow-up questions
  const controller = useRef(null)

  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, loading, open])
  useEffect(() => { open && inputRef.current?.focus() }, [open])
  useEffect(() => { const k = e => e.key === 'Escape' && setOpen(false); addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [])
  useEffect(() => () => controller.current?.abort(), [])

  // `run` performs the request; `shown` is what appears as the visitor's message.
  async function ask(shown, run) {
    if (loading) return
    setMsgs(m => [...m, { role: 'user', text: shown }]); setInput(''); setLoading(true)
    controller.current = new AbortController()
    const signal = controller.current.signal
    try {
      const r = await run({ sessionId: sessionId.current, language, signal })
      if (signal.aborted) return
      sessionId.current = r.sessionId || sessionId.current
      setMsgs(m => [...m, { role: 'assistant', text: r.answer, sources: r.sources }])
    } catch (e) {
      if (signal.aborted) return
      setMsgs(m => [...m, { role: 'assistant', error: true, text: e.message || 'Something went wrong. Please try again.' }])
    } finally {
      if (!signal.aborted) setLoading(false)
    }
  }

  const send = (text) => { const message = text.trim(); if (message) ask(message, (o) => sendChatMessage(message, o)) }
  const pick = (s) => {
    if (s.kind === 'recruiter') return ask(s.label, (o) => getRecruiterOverview(o))
    if (s.kind === 'recommend') return ask(s.label, (o) => recommendProjects(s.interests, o))
    return send(s.label)
  }
  function clear() {
    controller.current?.abort()
    sessionId.current = null
    setMsgs([WELCOME]); setInput(''); setLoading(false)
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section role="dialog" aria-label="Chetan's AI Assistant" initial={{ opacity: 0, y: 24, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: .96 }} transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            className="glass fixed inset-x-0 top-0 z-50 flex h-[100dvh] flex-col overflow-hidden bg-ink sm:inset-auto sm:bottom-20 sm:right-4 sm:h-[min(520px,calc(100dvh-6.5rem))] sm:w-[min(360px,calc(100vw-2rem))] sm:rounded-2xl sm:shadow-2xl">
            <header className="flex items-center gap-3 border-b border-line p-4">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-volt to-iris"><Bot size={18} /></span>
              <div className="flex-1"><h2 className="font-display font-semibold leading-tight">Chetan's AI Assistant</h2><p className="text-xs text-mute">Answers about his work</p></div>
              <div role="group" aria-label="Answer language" className="flex rounded-full border border-line p-0.5 text-xs">
                {LANGUAGES.map(l => (
                  <button key={l.code} onClick={() => setLanguage(l.code)} aria-pressed={language === l.code} aria-label={l.name} title={l.name}
                    className={`rounded-full px-2.5 py-1 transition ${language === l.code ? 'bg-white/15 text-white' : 'text-mute hover:text-white'}`}>{l.short}</button>
                ))}
              </div>
              <button onClick={clear} aria-label="Clear conversation" title="Clear conversation" className="rounded-full p-2 text-mute hover:bg-white/10 hover:text-white"><Trash2 size={16} /></button>
              <button onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-2 text-mute hover:bg-white/10 hover:text-white"><X size={18} /></button>
            </header>
            <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
              {msgs.map((m, i) => <Message key={i} m={m} />)}
              {msgs.length === 1 && (
                <div className="flex flex-wrap gap-2 pt-2">{SUGGESTIONS.map(s => <button key={s.label} onClick={() => pick(s)} className="rounded-full border border-line px-3 py-1.5 text-left text-xs text-white/80 transition hover:border-volt hover:text-white">{s.label}</button>)}</div>
              )}
              {loading && <div className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-white/[.07] px-4 py-3" aria-label="Assistant is typing">{[0, 1, 2].map(i => <span key={i} className="dot h-1.5 w-1.5 rounded-full bg-white" style={{ animationDelay: `${i * .2}s` }} />)}</div>}
              <div ref={end} />
            </div>
            <form onSubmit={e => { e.preventDefault(); send(input) }} className="flex gap-2 border-t border-line p-3">
              <label htmlFor="chat-input" className="sr-only">Message</label>
              <input id="chat-input" ref={inputRef} value={input} onChange={e => setInput(e.target.value)} placeholder="Ask about projects, skills…" maxLength={500} className="flex-1 rounded-full border border-line bg-panel px-4 py-2.5 text-sm outline-none focus:border-volt" />
              <button disabled={!input.trim() || loading} aria-label="Send message" className="grid h-10 w-10 place-items-center rounded-full bg-volt transition disabled:opacity-40"><Send size={16} /></button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
      <motion.button onClick={() => setOpen(!open)} aria-label={open ? 'Close assistant' : 'Open AI assistant'} aria-expanded={open}
        initial={{ scale: 0 }} animate={{ scale: 1 }} whileHover={{ scale: 1.08 }} whileTap={{ scale: .94 }}
        className={`fixed bottom-5 right-5 z-[60] grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-volt to-iris shadow-lg shadow-volt/30 sm:bottom-6 sm:right-6 ${open ? 'max-sm:hidden' : ''}`}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={open ? 'x' : 'bot'} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: .15 }}>{open ? <X /> : <Bot />}</motion.span>
        </AnimatePresence>
      </motion.button>
    </>
  )
}
