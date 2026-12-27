import { motion } from 'motion/react'
import { FolderGit2, FileText, Github, Linkedin } from 'lucide-react'
import Background from '../components/Background'
import Button from '../components/Button'
import { usePortfolio } from '../context/PortfolioContext'

const words = 'Building Intelligent Experiences with AI.'.split(' ')

export default function Hero() {
  const { profile } = usePortfolio()
  return (
    <section id="home" className="relative flex min-h-screen items-center overflow-hidden">
      <div className="grid-bg absolute inset-0" aria-hidden />
      <Background />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-6 pb-16 pt-32 lg:grid-cols-[1fr_340px]">
        {profile.photo && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mx-auto w-48 sm:w-60 lg:order-2 lg:w-full"
          >
            <div className="rounded-full bg-gradient-to-br from-volt via-iris to-transparent p-[3px] shadow-2xl shadow-volt/20">
              <img
                src={profile.photo}
                alt={`Portrait of ${profile.name}`}
                width="340"
                height="340"
                fetchpriority="high"
                className="aspect-square w-full rounded-full bg-ink object-cover"
              />
            </div>
          </motion.div>
        )}

        <div className="lg:order-1">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .1 }} className="mb-6 inline-flex items-center gap-2 rounded-full border border-line px-4 py-1.5 text-sm text-mute">
            <span className="h-2 w-2 rounded-full bg-volt" /> Currently exploring {profile.focus}
          </motion.p>
          <h1 className="max-w-4xl font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl xl:text-7xl">
            {words.map((w, i) => (
              <span key={i} className="inline-block overflow-hidden pb-2 align-bottom">
                <motion.span className="inline-block" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: .7, delay: .15 + i * .09, ease: [.2, .7, .2, 1] }}>{w}&nbsp;</motion.span>
              </span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .9 }} className="mt-8 max-w-xl text-lg text-mute">
            I'm Chetan, an AI/ML developer exploring the intersection of Artificial Intelligence, Generative AI, and Backend Engineering.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.05 }} className="mt-10 flex flex-wrap gap-3">
            <Button href="#projects" icon={FolderGit2}>View projects</Button>
            {profile.resumeUrl && <Button href={profile.resumeUrl} download variant="ghost" icon={FileDown}>Download resume</Button>}
            {profile.github && <Button href={profile.github} variant="ghost" icon={Github}>GitHub</Button>}
            {profile.linkedin && <Button href={profile.linkedin} variant="ghost" icon={Linkedin}>LinkedIn</Button>}
            
          </motion.div>
        </div>
      </div>
    </section>
  )
}
