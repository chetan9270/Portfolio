// What each editable resource looks like. The backend validators (backend/validators/*) are the source of truth;
// `clearable` marks optional fields the backend lets you empty out.
const CATEGORIES = ['Programming', 'AI/ML', 'Generative AI', 'Backend', 'Frontend', 'Database', 'Tools']

export const RESOURCES = {
  projects: {
    label: 'Projects', singular: 'project', path: 'projects',
    title: (p) => p.title,
    subtitle: (p) => [p.featured && 'Featured', p.technologies?.join(', ')].filter(Boolean).join(' | '),
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, max: 120 },
      { name: 'description', label: 'Description', type: 'textarea', required: true, max: 3000 },
      { name: 'technologies', label: 'Technologies', type: 'list', hint: 'One per line, or separated by commas.' },
      { name: 'features', label: 'What it does (highlights)', type: 'list', split: 'lines', hint: 'One per line. List only what you have actually built.' },
      { name: 'category', label: 'Domains', type: 'list', hint: 'For example: Machine Learning, Web Development.' },
      { name: 'githubUrl', label: 'GitHub URL', type: 'url', clearable: true },
      { name: 'liveUrl', label: 'Live demo URL', type: 'url', clearable: true },
      { name: 'status', label: 'Status', type: 'select', options: ['planned', 'in-progress', 'completed'], clearable: true },
      { name: 'featured', label: 'Show as a featured project', type: 'checkbox' },
      { name: 'displayOrder', label: 'Display order', type: 'number', hint: 'Lower numbers appear first.' },
    ],
    advanced: [
      { name: 'slug', label: 'Slug', type: 'text', max: 100, hint: 'Lowercase letters, numbers and hyphens. Created from the title if empty. Change it only if you must: it links the project to the AI.' },
      { name: 'problemStatement', label: 'Problem statement', type: 'textarea', max: 2000, clearable: true },
      { name: 'solution', label: 'Solution', type: 'textarea', max: 2000, clearable: true },
      { name: 'architecture', label: 'Architecture', type: 'textarea', max: 3000, clearable: true },
      { name: 'challenges', label: 'Challenges', type: 'list', split: 'lines', hint: 'One per line.' },
    ],
    advancedLabel: 'More details (the AI uses these to explain the project)',
  },
  skills: {
    label: 'Skills', singular: 'skill', path: 'skills',
    title: (s) => s.name,
    subtitle: (s) => `${s.category}${s.level ? `, ${s.level}` : ''}`,
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true, max: 60 },
      { name: 'category', label: 'Category', type: 'select', options: CATEGORIES, required: true },
      { name: 'level', label: 'Level', type: 'select', options: ['exploring', 'learning', 'comfortable', 'proficient'], hint: 'Be honest: "exploring" is the default.' },
    ],
  },
  experience: {
    label: 'Experience', singular: 'experience entry', path: 'experience',
    title: (e) => e.title,
    subtitle: (e) => `${e.organization}, ${String(e.startDate).slice(0, 7)} to ${e.current || !e.endDate ? 'present' : String(e.endDate).slice(0, 7)}`,
    fields: [
      { name: 'title', label: 'Role or title', type: 'text', required: true, max: 150 },
      { name: 'organization', label: 'Organization', type: 'text', required: true, max: 150 },
      { name: 'type', label: 'Type', type: 'select', options: ['internship', 'full-time', 'part-time', 'freelance', 'open-source', 'hackathon', 'other'] },
      { name: 'location', label: 'Location', type: 'text', max: 100, clearable: true },
      { name: 'startDate', label: 'Start date', type: 'date', required: true },
      { name: 'endDate', label: 'End date', type: 'date', clearable: true },
      { name: 'current', label: 'I currently do this', type: 'checkbox' },
      { name: 'description', label: 'Description', type: 'textarea', max: 2000, clearable: true },
      { name: 'highlights', label: 'Highlights', type: 'list', split: 'lines', hint: 'One per line.' },
      { name: 'technologies', label: 'Technologies', type: 'list' },
    ],
  },
  certifications: {
    label: 'Certifications', singular: 'certification', path: 'certifications',
    title: (c) => c.title,
    subtitle: (c) => c.issuer,
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, max: 200 },
      { name: 'issuer', label: 'Issued by', type: 'text', required: true, max: 150 },
      { name: 'issueDate', label: 'Issue date', type: 'date', clearable: true },
      { name: 'credentialId', label: 'Credential ID', type: 'text', max: 100, clearable: true },
      { name: 'credentialUrl', label: 'Credential URL', type: 'url', clearable: true },
    ],
  },
}
