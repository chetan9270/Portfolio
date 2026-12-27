import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Menu, X } from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'
import Button from './Button'


export default function Navbar() {
  const { profile, experience, certifications } = usePortfolio()
  const hasCredentials = experience.length + certifications.length > 0
  const links = ['home', 'about', 'skills', 'projects', ...(hasCredentials ? ['experience'] : []), 'contact']
  const [active, setActive] = useState('home')
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 40)
    onScroll(); addEventListener('scroll', onScroll, { passive: true })
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    links.forEach(l => document.getElementById(l) && io.observe(document.getElementById(l)))
    return () => { removeEventListener('scroll', onScroll); io.disconnect() }
  }, [links.join(',')])

  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${scrolled ? 'py-2' : 'py-4'}`}>
      <nav aria-label="Main" className={`mx-auto flex max-w-6xl items-center justify-between rounded-full px-5 py-2.5 transition-all ${scrolled ? 'glass mx-3 sm:mx-auto' : ''}`}>
        <a href="#home" className="font-display text-lg font-bold" aria-label="Home">{profile.monogram}<span className="text-volt">.</span></a>
        <ul className="hidden items-center gap-1 md:flex">
          {links.map(l => (
            <li key={l}>
              <a href={`#${l}`} aria-current={active === l ? 'true' : undefined} className="relative rounded-full px-4 py-2 text-sm capitalize text-mute transition hover:text-white aria-[current=true]:text-white">
                {active === l && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-white/10" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <span className="relative">{l}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          {profile.resumeUrl && <Button href={profile.resumeUrl} download className="hidden !py-2 md:inline-flex">Resume</Button>}
          <button className="rounded-full p-2 md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.ul initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="glass mx-3 mt-2 rounded-3xl p-3 md:hidden">
            {links.map((l, i) => (
              <motion.li key={l} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0, transition: { delay: i * .04 } }}>
                <a href={`#${l}`} onClick={() => setOpen(false)} className={`block rounded-2xl px-4 py-3 text-lg capitalize ${active === l ? 'bg-white/10' : 'text-mute'}`}>{l}</a>
              </motion.li>
            ))}
            {profile.resumeUrl && <li className="p-2"><Button href={profile.resumeUrl} download className="w-full justify-center">Resume</Button></li>}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  )
}
