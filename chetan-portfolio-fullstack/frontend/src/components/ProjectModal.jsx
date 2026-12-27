import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X, Github, ExternalLink, Sparkles, AlertCircle } from 'lucide-react'
import { ProjectVisual } from './ProjectCard'
import Button from './Button'
import FormattedText from './chat/FormattedText'
import { explainProject } from '../services/chatService'

export default function ProjectModal({ project: p, onClose }) {
  const [ai, setAi] = useState({ state: 'idle' })
  const controller = useRef(null)

  // Start fresh (and cancel any request in flight) whenever a different project is opened or the modal closes.
  useEffect(() => {
    setAi({ state: 'idle' })
    return () => controller.current?.abort()
  }, [p?.id])

  async function explain() {
    controller.current?.abort()
    controller.current = new AbortController()
    const { signal } = controller.current
    setAi({ state: 'loading' })
    try {
      const r = await explainProject(p.id, { signal })
      if (!signal.aborted) setAi({ state: 'done', answer: r.answer })
    } catch (e) {
      if (signal.aborted) return
      setAi({ state: 'error', error: e.status === 404 ? "The assistant doesn't have details about this project yet." : e.message })
    }
  }

  useEffect(() => {
    if (!p) return
    const k = e => e.key === 'Escape' && onClose()
    addEventListener('keydown', k); document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [p, onClose])
  return (
    <AnimatePresence>
      {p && (
        <motion.div className="fixed inset-0 z-50 grid place-items-end bg-black/70 backdrop-blur-sm sm:place-items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-label={p.name} onClick={e => e.stopPropagation()}
            initial={{ y: 60, opacity: 0, scale: .97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-line bg-panel sm:rounded-3xl">
            <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-10 rounded-full bg-black/50 p-2 hover:bg-black/80"><X size={18} /></button>
            <ProjectVisual p={p} className="h-48" />
            <div className="p-6 sm:p-8">
              <h3 className="font-display text-3xl font-semibold">{p.name}</h3>
              <p className="mt-3 text-mute">{p.description}</p>
              {p.tech.length > 0 && <ul className="mt-5 flex flex-wrap gap-2">{p.tech.map(t => <li key={t} className="rounded-full border border-line px-3 py-1 text-xs">{t}</li>)}</ul>}
              <h4 className="mt-8 font-medium">What it does</h4>
              {p.highlights.length
                ? <ul className="mt-3 list-disc space-y-2 pl-5 text-mute">{p.highlights.map(h => <li key={h}>{h}</li>)}</ul>
                : <p className="mt-3 text-mute">Implementation details will be added as the project progresses.</p>}
              <div className="mt-8 border-t border-line pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-medium">Ask the AI about this project</h4>
                    <p className="text-sm text-mute">Answers use only the information in this portfolio.</p>
                  </div>
                  <button onClick={explain} disabled={ai.state === 'loading'} className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm transition hover:border-volt disabled:opacity-60">
                    <Sparkles size={16} aria-hidden />{ai.state === 'loading' ? 'Thinking…' : ai.state === 'done' ? 'Explain again' : 'Explain with AI'}
                  </button>
                </div>
                <div aria-live="polite">
                  {ai.state === 'done' && <div className="mt-4 rounded-2xl bg-white/[.05] p-4 text-sm leading-relaxed text-white/80"><FormattedText text={ai.answer} /></div>}
                  {ai.state === 'error' && <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-red-300"><AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden />{ai.error}</p>}
                </div>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                {p.github && <Button href={p.github} icon={Github}>Source code</Button>}
                {p.demo && <Button href={p.demo} variant="ghost" icon={ExternalLink}>Live demo</Button>}
                {!p.github && !p.demo && <p className="text-sm text-mute">Links will be added soon.</p>}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
