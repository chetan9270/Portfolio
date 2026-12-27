import { useEffect, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { admin } from './adminApi'
import { Field, toForm, toPayload, validate, primaryBtn, ghostBtn, inputClass } from './fields'

const FIELDS = [
  { name: 'fullName', label: 'Full name', type: 'text', required: true, max: 100 },
  { name: 'headline', label: 'Headline', type: 'text', max: 200, clearable: true },
  { name: 'bio', label: 'Short bio', type: 'textarea', max: 2000, clearable: true },
  { name: 'location', label: 'Location', type: 'text', max: 100, clearable: true },
  { name: 'publicEmail', label: 'Public email', type: 'email', clearable: true, hint: 'Shown in the Contact section of the site.' },
  { name: 'resumeUrl', label: 'Resume URL', type: 'url', clearable: true, hint: 'A link to your resume PDF. Adds a Download resume button.' },
  { name: 'availability', label: 'Availability', type: 'text', max: 300, clearable: true, hint: 'For example: open to internships from June. The AI will quote this, so keep it true.' },
  { name: 'interests', label: 'Interests', type: 'list', hint: 'One per line, or separated by commas.' },
]
const SOCIAL = [
  { name: 'github', label: 'GitHub URL', type: 'url' },
  { name: 'linkedin', label: 'LinkedIn URL', type: 'url' },
  { name: 'website', label: 'Website URL', type: 'url' },
]
const emptyEdu = { degree: '', institution: '', expectedGraduationYear: '' }

export default function ProfileForm({ onChanged }) {
  const [form, setForm] = useState(null)
  const [social, setSocial] = useState({})
  const [edu, setEdu] = useState([])
  const [errors, setErrors] = useState({})
  const [msg, setMsg] = useState({ type: '', text: '' })
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    admin.profile()
      .then((r) => {
        setForm(toForm(FIELDS, r.data))
        setSocial(toForm(SOCIAL, r.data.socialLinks || {}))
        setEdu((r.data.education || []).map((e) => ({ degree: e.degree, institution: e.institution, expectedGraduationYear: e.expectedGraduationYear ?? '' })))
      })
      .catch((e) => setMsg({ type: 'error', text: e.message }))
  }, [])

  async function submit(e) {
    e.preventDefault()
    const errs = { ...validate(FIELDS, form), ...validate(SOCIAL, social) }
    edu.forEach((row, i) => {
      if (!row.degree.trim() || !row.institution.trim()) errs[`edu${i}`] = 'Add both the degree and the institution, or remove the row.'
      else if (row.expectedGraduationYear && !/^\d{4}$/.test(String(row.expectedGraduationYear).trim())) errs[`edu${i}`] = 'Use a four-digit year.'
    })
    setErrors(errs); setMsg({ type: '', text: '' })
    if (Object.keys(errs).length) { setMsg({ type: 'error', text: 'Fix the highlighted fields and save again.' }); return }

    const payload = toPayload(FIELDS, form, 'update')
    payload.socialLinks = Object.fromEntries(Object.entries(toPayload(SOCIAL, social, 'create')))
    payload.education = edu.map((r) => ({
      degree: r.degree.trim(), institution: r.institution.trim(),
      ...(String(r.expectedGraduationYear).trim() && { expectedGraduationYear: Number(r.expectedGraduationYear) }),
    }))
    setBusy(true)
    try { await admin.updateProfile(payload); setMsg({ type: 'ok', text: 'Profile saved.' }); onChanged() }
    catch (err) {
      const fe = Object.fromEntries((err.errors || []).map((x) => [x.field.split('.').pop(), x.message]))
      setErrors(fe); setMsg({ type: 'error', text: Object.keys(fe).length ? 'Fix the highlighted fields and save again.' : err.message })
    } finally { setBusy(false) }
  }

  if (!form) return msg.text ? <p role="alert" className="text-sm text-red-400">{msg.text}</p> : <p className="text-mute">Loading…</p>

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <h2 className="font-display text-2xl font-semibold">Profile</h2>
      {FIELDS.map((f) => <Field key={f.name} f={f} value={form[f.name]} onChange={(v) => setForm((s) => ({ ...s, [f.name]: v }))} error={errors[f.name]} />)}

      <fieldset className="space-y-4 rounded-2xl border border-line p-4">
        <legend className="px-2 text-sm font-medium">Links</legend>
        {SOCIAL.map((f) => <Field key={f.name} f={f} value={social[f.name]} onChange={(v) => setSocial((s) => ({ ...s, [f.name]: v }))} error={errors[f.name]} />)}
        <p className="text-xs text-mute">Leave a link empty to remove it from the site.</p>
      </fieldset>

      <fieldset className="space-y-3 rounded-2xl border border-line p-4">
        <legend className="px-2 text-sm font-medium">Education</legend>
        {edu.map((row, i) => (
          <div key={i}>
            <div className="grid gap-2 sm:grid-cols-[1fr_1fr_110px_auto]">
              <input aria-label="Degree" placeholder="Degree" value={row.degree} onChange={(e) => setEdu((r) => r.map((x, j) => j === i ? { ...x, degree: e.target.value } : x))} className={inputClass} />
              <input aria-label="Institution" placeholder="Institution" value={row.institution} onChange={(e) => setEdu((r) => r.map((x, j) => j === i ? { ...x, institution: e.target.value } : x))} className={inputClass} />
              <input aria-label="Expected graduation year" placeholder="Year" inputMode="numeric" maxLength={4} value={row.expectedGraduationYear} onChange={(e) => setEdu((r) => r.map((x, j) => j === i ? { ...x, expectedGraduationYear: e.target.value } : x))} className={inputClass} />
              <button type="button" onClick={() => setEdu((r) => r.filter((_, j) => j !== i))} aria-label="Remove education row" className="rounded-full p-2 text-mute hover:bg-white/10 hover:text-white"><X size={16} /></button>
            </div>
            {errors[`edu${i}`] && <p role="alert" className="mt-1 text-sm text-red-400">{errors[`edu${i}`]}</p>}
          </div>
        ))}
        <button type="button" onClick={() => setEdu((r) => [...r, { ...emptyEdu }])} className={ghostBtn}><Plus size={14} aria-hidden />Add education</button>
      </fieldset>

      <div aria-live="polite">{msg.text && <p role={msg.type === 'error' ? 'alert' : undefined} className={`text-sm ${msg.type === 'ok' ? 'text-emerald-400' : 'text-red-400'}`}>{msg.text}</p>}</div>
      <button disabled={busy} className={primaryBtn}>{busy ? 'Saving…' : 'Save profile'}</button>
    </form>
  )
}
