import { useState } from 'react'
import { motion } from 'motion/react'
import { Mail, Github, Linkedin, Send, CheckCircle2, AlertCircle } from 'lucide-react'
import SectionHeading from '../components/SectionHeading'
import { usePortfolio } from '../context/PortfolioContext'
import { post, paths } from '../services/api'

const empty = { name: '', email: '', subject: '', message: '' }
const field = 'w-full rounded-xl border border-line bg-panel px-4 py-3 text-sm outline-none transition focus:border-volt'

function validate(v) {
  const e = {}
  if (v.name.trim().length < 2) e.name = 'Enter your name.'
  if (!/^\S+@\S+\.\S+$/.test(v.email)) e.email = 'Enter a valid email address.'
  if (v.subject.trim().length < 3) e.subject = 'Add a short subject.'
  if (v.message.trim().length < 10) e.message = 'Write at least 10 characters.'
  return e
}

export default function Contact() {
  const { profile } = usePortfolio()
  const [v, setV] = useState(empty)
  const [trap, setTrap] = useState('') // honeypot: hidden from people, bots fill it in
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState({ state: 'idle' })

  async function submit(e) {
    e.preventDefault()
    const errs = validate(v); setErrors(errs)
    if (Object.keys(errs).length) return
    setStatus({ state: 'loading' })
    try { await post(paths.contact, { ...v, website: trap }); setStatus({ state: 'success' }); setV(empty) }
    catch (err) {
      // The server validates again; show its field-level messages next to the right inputs.
      const fieldErrors = Object.fromEntries((err.errors || []).filter(e => e.field in empty).map(e => [e.field, e.message]))
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors)
      setStatus({ state: 'error', msg: Object.keys(fieldErrors).length ? 'Fix the highlighted fields and send again.' : err.message })
    }
  }

  const links = [
    profile.email && { icon: Mail, label: profile.email, href: `mailto:${profile.email}` },
    profile.github && { icon: Github, label: 'github.com/chetan9270', href: profile.github },
    profile.linkedin && { icon: Linkedin, label: 'LinkedIn', href: profile.linkedin },
  ].filter(Boolean)

  const input = (name, label, type = 'text', max) => (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm text-mute">{label}</label>
      <input id={name} type={type} maxLength={max} value={v[name]} onChange={e => setV({ ...v, [name]: e.target.value })} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${name}-err` : undefined} className={field} />
      {errors[name] && <p id={`${name}-err`} className="mt-1 text-sm text-red-400">{errors[name]}</p>}
    </div>
  )

  return (
    <section id="contact" className="mx-auto max-w-6xl px-6 py-28">
      <SectionHeading title="Let's talk" text="Questions, project ideas or opportunities. Send a message and I'll reply." />
      <div className="grid gap-12 md:grid-cols-5">
        <ul className="space-y-3 md:col-span-2">
          {links.map(({ icon: Icon, label, href }) => (
            <li key={label}><a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="flex items-center gap-3 rounded-2xl border border-line bg-panel p-4 transition hover:border-volt/50"><Icon size={18} className="text-volt" aria-hidden />{label}</a></li>
          ))}
        </ul>
        <form onSubmit={submit} noValidate className="space-y-4 md:col-span-3">
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>Website<input name="website" tabIndex={-1} autoComplete="off" value={trap} onChange={e => setTrap(e.target.value)} /></label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">{input('name', 'Name', 'text', 100)}{input('email', 'Email', 'email', 254)}</div>
          {input('subject', 'Subject', 'text', 150)}
          <div>
            <label htmlFor="message" className="mb-1.5 block text-sm text-mute">Message</label>
            <textarea id="message" rows={5} maxLength={2000} value={v.message} onChange={e => setV({ ...v, message: e.target.value })} aria-invalid={!!errors.message} className={field} />
            {errors.message && <p className="mt-1 text-sm text-red-400">{errors.message}</p>}
          </div>
          <button disabled={status.state === 'loading'} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-white/85 active:scale-95 disabled:opacity-60"><Send size={16} aria-hidden />{status.state === 'loading' ? 'Sending…' : 'Send message'}</button>
          <div role="status" aria-live="polite">
            {status.state === 'success' && <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 text-emerald-400"><CheckCircle2 size={18} />Message sent. Thanks for reaching out.</motion.p>}
            {status.state === 'error' && <motion.p role="alert" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 text-red-400"><AlertCircle size={18} />Couldn't send your message. {status.msg}</motion.p>}
          </div>
        </form>
      </div>
    </section>
  )
}
