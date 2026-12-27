import { useState } from 'react'
import { motion } from 'motion/react'
import SectionHeading from '../components/SectionHeading'
import ProjectCard from '../components/ProjectCard'
import ProjectModal from '../components/ProjectModal'
import { usePortfolio } from '../context/PortfolioContext'

const reveal = { initial: { opacity: 0, y: 30 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: .6 } }

export default function Projects() {
  const { projects } = usePortfolio()
  const [selected, setSelected] = useState(null)
  const featured = projects.filter(p => p.featured), rest = projects.filter(p => !p.featured)
  return (
    <section id="projects" className="mx-auto max-w-6xl px-6 py-28">
      <SectionHeading title="Projects" text="Things I've built or am building. Open any card for details." />
      <div className="space-y-6">
        {featured.map((p, i) => <motion.div key={p.id} {...reveal}><ProjectCard project={p} large flip={i % 2 === 1} onOpen={setSelected} /></motion.div>)}
        <div className="grid gap-6 pt-2 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p, i) => <motion.div key={p.id} {...reveal} transition={{ duration: .6, delay: i * .08 }}><ProjectCard project={p} onOpen={setSelected} /></motion.div>)}
        </div>
      </div>
      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    </section>
  )
}
