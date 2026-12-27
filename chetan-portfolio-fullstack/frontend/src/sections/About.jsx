import { motion } from 'motion/react'
import SectionHeading from '../components/SectionHeading'
import { profile } from '../data/profile'

const fade = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-80px' }, transition: { duration: .6 } }

export default function About() {
  return (
    <section id="about" className="mx-auto max-w-6xl px-6 py-28">
      <SectionHeading title="A student who builds while learning." />
      <div className="grid gap-12 md:grid-cols-5">
        <motion.div {...fade} className="space-y-5 text-lg text-white/80 md:col-span-3">
          <p>I'm pursuing a {profile.education.degree} at {profile.education.college}, graduating in {profile.education.graduation}.</p>
          <p>I got into AI because I like turning models into things people can actually use. That means learning the machine learning side and the backend and frontend that surround it.</p>
          <p>My approach is simple: pick a real problem, build a working version, then improve it. I'm still learning, and I'd rather ship something honest than overstate what I know.</p>
        </motion.div>
        <motion.aside {...fade} transition={{ duration: .6, delay: .15 }} className="rounded-3xl border border-line bg-panel p-6 md:col-span-2">
          <h3 className="font-display text-lg font-semibold">Current interests</h3>
          <ul className="mt-4 flex flex-wrap gap-2">{profile.interests.map(i => <li key={i} className="rounded-full bg-white/[.06] px-3 py-1 text-sm text-white/80">{i}</li>)}</ul>
        </motion.aside>
      </div>
    </section>
  )
}
