import { motion } from 'motion/react'
import { ExternalLink } from 'lucide-react'
import SectionHeading from '../components/SectionHeading'
import { usePortfolio } from '../context/PortfolioContext'

const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: .5 } }
const TYPE_LABEL = { internship: 'Internship', 'full-time': 'Full-time', 'part-time': 'Part-time', freelance: 'Freelance', 'open-source': 'Open source', hackathon: 'Hackathon', other: '' }

const month = (d) => new Date(d).toLocaleDateString('en', { month: 'short', year: 'numeric' })
const range = (e) => `${month(e.startDate)} to ${e.current || !e.endDate ? 'present' : month(e.endDate)}`

// Shown only when the backend has entries. Nothing is invented while the lists are empty.
export default function Experience() {
  const { experience, certifications } = usePortfolio()
  if (experience.length === 0 && certifications.length === 0) return null

  return (
    <section id="experience" className="mx-auto max-w-6xl px-6 py-28">
      <SectionHeading title="Experience" text={experience.length ? 'Internships, hackathons, open source and other hands-on work.' : 'Certifications and credentials.'} />

      {experience.length > 0 && (
        <ul className="space-y-4">
          {experience.map((e) => (
            <motion.li key={e._id} {...reveal} className="rounded-3xl border border-line bg-panel p-6 sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="font-display text-xl font-semibold">{e.title}</h3>
                <p className="text-sm text-mute">{range(e)}</p>
              </div>
              <p className="mt-1 text-white/80">{e.organization}{TYPE_LABEL[e.type] ? `, ${TYPE_LABEL[e.type].toLowerCase()}` : ''}{e.location ? `, ${e.location}` : ''}</p>
              {e.description && <p className="mt-4 text-mute">{e.description}</p>}
              {e.highlights?.length > 0 && <ul className="mt-4 list-disc space-y-1.5 pl-5 text-mute">{e.highlights.map((h) => <li key={h}>{h}</li>)}</ul>}
              {e.technologies?.length > 0 && <ul className="mt-5 flex flex-wrap gap-2">{e.technologies.map((t) => <li key={t} className="rounded-full border border-line px-3 py-1 text-xs text-white/80">{t}</li>)}</ul>}
            </motion.li>
          ))}
        </ul>
      )}

      {certifications.length > 0 && (
        <div className={experience.length ? 'mt-14' : ''}>
          {experience.length > 0 && <h3 className="mb-6 font-display text-2xl font-semibold">Certifications</h3>}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {certifications.map((c) => (
              <motion.li key={c._id} {...reveal} className="flex flex-col justify-between rounded-3xl border border-line bg-panel p-6">
                <div>
                  <h4 className="font-display text-lg font-semibold">{c.title}</h4>
                  <p className="mt-1 text-white/80">{c.issuer}</p>
                  {c.issueDate && <p className="mt-1 text-sm text-mute">Issued {month(c.issueDate)}</p>}
                </div>
                {c.credentialUrl && <a href={c.credentialUrl} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium hover:text-volt">View credential <ExternalLink size={14} aria-hidden /></a>}
              </motion.li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
