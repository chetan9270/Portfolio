import { get, paths } from './api'
import { projects as staticProjects } from '../data/projects'
import { skillGroups as staticSkillGroups } from '../data/skills'

// The API does not store card colours, so new projects cycle through these.
const PALETTE = [['#4f7cff', '#8b5cf6'], ['#8b5cf6', '#22d3ee'], ['#22d3ee', '#4f7cff'], ['#6366f1', '#a855f7'], ['#3b82f6', '#06b6d4']]
const staticById = Object.fromEntries(staticProjects.map((p) => [p.id, p]))

// API project -> the shape the existing components already use.
export function mapProject(p, index) {
  const id = p.slug || p._id
  const known = staticById[id]
  return {
    id,
    name: p.title,
    featured: Boolean(p.featured),
    description: p.description,
    tech: p.technologies || [],
    github: p.githubUrl || '',
    demo: p.liveUrl || '',
    image: known?.image || '',
    gradient: known?.gradient || PALETTE[index % PALETTE.length],
    highlights: p.features || [],
  }
}

// API skills are flat ({ name, category }); the site shows grouped cards with icons.
const CATEGORY_TO_GROUP = {
  Programming: 'Programming',
  Frontend: 'Frontend',
  Backend: 'Backend',
  'AI/ML': 'AI and Machine Learning',
  'Generative AI': 'Generative AI',
  Database: 'Databases and Tools',
  Tools: 'Databases and Tools',
}

export function mapSkillGroups(skills) {
  const items = {}
  for (const s of skills) {
    const group = CATEGORY_TO_GROUP[s.category]
    if (!group) continue
    items[group] = [...new Set([...(items[group] || []), s.name])]
  }
  return staticSkillGroups.map((g) => ({ ...g, items: items[g.title] || [] })).filter((g) => g.items.length > 0)
}

// Only non-empty values from the API replace the local ones.
const filled = (v) => (typeof v === 'string' && v.trim() ? v.trim() : undefined)

export function mapProfile(api, base) {
  const overrides = {
    github: filled(api?.socialLinks?.github),
    linkedin: filled(api?.socialLinks?.linkedin),
    email: filled(api?.publicEmail),
    resumeUrl: filled(api?.resumeUrl),
  }
  return { ...base, ...Object.fromEntries(Object.entries(overrides).filter(([, v]) => v)) }
}

// Fetches everything in parallel. Each part succeeds or fails on its own, and anything
// missing simply keeps the built-in content from src/data.
export async function loadPortfolio(baseProfile, signal) {
  const [profile, projects, skills, experience, certifications] = await Promise.allSettled([
    get(paths.profile, signal, 60000),
    get(paths.projects, signal, 60000),
    get(paths.skills, signal, 60000),
    get(paths.experience, signal, 60000),
    get(paths.certifications, signal, 60000),
  ])
  const result = {}
  if (profile.status === 'fulfilled' && profile.value.data) result.profile = mapProfile(profile.value.data, baseProfile)
  if (projects.status === 'fulfilled' && projects.value.data?.length) result.projects = projects.value.data.map(mapProject)
  if (skills.status === 'fulfilled' && skills.value.data?.length) {
    const groups = mapSkillGroups(skills.value.data)
    if (groups.length) result.skillGroups = groups
  }
  // Experience and certifications have no built-in content: they appear once you add real entries.
  if (experience.status === 'fulfilled' && Array.isArray(experience.value.data)) result.experience = experience.value.data
  if (certifications.status === 'fulfilled' && Array.isArray(certifications.value.data)) result.certifications = certifications.value.data
  return result
}
