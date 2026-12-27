import { motion } from 'motion/react'
import SectionHeading from '../components/SectionHeading'
import { usePortfolio } from '../context/PortfolioContext'

const container = { hidden: {}, show: { transition: { staggerChildren: .08 } } }
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: .5 } } }

export default function Skills() {
  const { skillGroups } = usePortfolio()
  return (
    <section id="skills" className="mx-auto max-w-6xl px-6 py-28">
      <SectionHeading title="What I work with" text="Tools I use to build projects. I'm still growing in each of them." />
      <motion.div variants={container} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map(({ title, icon: Icon, items }) => (
          <motion.div key={title} variants={item} whileHover={{ y: -4 }} className="group rounded-3xl border border-line bg-panel p-6 transition-colors hover:border-volt/50">
            <Icon className="text-volt transition group-hover:text-iris" aria-hidden />
            <h3 className="mt-4 font-display text-lg font-semibold">{title}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">{items.map(s => <li key={s} className="rounded-full bg-white/[.06] px-3 py-1 text-sm text-white/80">{s}</li>)}</ul>
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}
