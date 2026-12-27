import { motion } from 'motion/react'
import { Github, ExternalLink, ArrowUpRight } from 'lucide-react'

export function ProjectVisual({ p, className = '' }) {
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: `linear-gradient(135deg, ${p.gradient[0]}33, ${p.gradient[1]}55)` }}>
      {p.image
        ? <img src={p.image} alt={`${p.name} preview`} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        : <div className="grid h-full place-items-center transition duration-700 group-hover:scale-110"><span className="font-display text-6xl font-bold text-white/15 sm:text-8xl">{p.name.split(' ').map(w => w[0]).join('')}</span></div>}
    </div>
  )
}

export default function ProjectCard({ project: p, onOpen, large = false, flip = false }) {
  const Links = (
    <div className="flex items-center gap-3 text-mute">
      {p.github && <a href={p.github} target="_blank" rel="noreferrer" aria-label={`${p.name} on GitHub`} className="hover:text-white"><Github size={18} /></a>}
      {p.demo && <a href={p.demo} target="_blank" rel="noreferrer" aria-label={`${p.name} live demo`} className="hover:text-white"><ExternalLink size={18} /></a>}
    </div>
  )
  const body = (
    <div className={`flex flex-col justify-between gap-6 ${large ? 'p-7 sm:p-10' : 'p-6'}`}>
      <div>
        <h3 className={`font-display font-semibold tracking-tight ${large ? 'text-3xl sm:text-4xl' : 'text-xl'}`}>{p.name}</h3>
        <p className="mt-3 text-mute">{p.description}</p>
        {p.tech.length > 0 && <ul className="mt-5 flex flex-wrap gap-2">{p.tech.map(t => <li key={t} className="rounded-full border border-line px-3 py-1 text-xs text-white/80">{t}</li>)}</ul>}
      </div>
      <div className="flex items-center justify-between">
        <button onClick={() => onOpen(p)} className="inline-flex items-center gap-1.5 text-sm font-medium hover:text-volt">View details <ArrowUpRight size={16} /></button>
        {Links}
      </div>
    </div>
  )
  return (
    <motion.article whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className={`group overflow-hidden rounded-3xl border border-line bg-panel ${large ? 'grid md:grid-cols-2' : 'flex flex-col'}`}>
      {flip ? <>{body}<ProjectVisual p={p} className="order-first min-h-56 md:order-last" /></> : <><ProjectVisual p={p} className={large ? 'min-h-56' : 'h-40'} />{body}</>}
    </motion.article>
  )
}
