// Shared form pieces for the admin panel.
export const inputClass = 'w-full rounded-xl border border-line bg-panel px-4 py-2.5 text-sm outline-none transition focus:border-volt'

export const parseList = (text, split) =>
  String(text || '').split(split === 'lines' ? /\n+/ : /[\n,]+/).map((s) => s.trim()).filter(Boolean)

// Item from the API -> form strings.
export function toForm(fields, item = {}) {
  const form = {}
  for (const f of fields) {
    const v = item[f.name]
    if (f.type === 'checkbox') form[f.name] = Boolean(v)
    else if (f.type === 'list') form[f.name] = Array.isArray(v) ? v.join('\n') : ''
    else if (f.type === 'date') form[f.name] = v ? String(v).slice(0, 10) : ''
    else form[f.name] = v ?? ''
  }
  return form
}

// Form strings -> request body.
//  create: empty optional fields are left out.
//  update: an emptied optional field becomes `null`, which tells the backend to clear it.
export function toPayload(fields, form, mode) {
  const out = {}
  for (const f of fields) {
    const v = form[f.name]
    if (f.type === 'checkbox') { out[f.name] = Boolean(v); continue }
    if (f.type === 'list') {
      const items = parseList(v, f.split)
      if (items.length > 0 || mode === 'update') out[f.name] = items
      continue
    }
    const s = String(v ?? '').trim()
    if (s === '') { if (mode === 'update' && f.clearable) out[f.name] = null; continue }
    out[f.name] = f.type === 'number' ? Number(s) : s
  }
  return out
}

const URL_RE = /^https?:\/\/\S+$/i
const EMAIL_RE = /^\S+@\S+\.\S+$/
export function validate(fields, form) {
  const errors = {}
  for (const f of fields) {
    const s = String(form[f.name] ?? '').trim()
    if (f.required && f.type !== 'checkbox' && !s) errors[f.name] = 'Required.'
    else if (s && f.type === 'url' && !URL_RE.test(s)) errors[f.name] = 'Enter a full URL starting with http:// or https://'
    else if (s && f.type === 'email' && !EMAIL_RE.test(s)) errors[f.name] = 'Enter a valid email address.'
    else if (s && f.type === 'number' && !/^\d+$/.test(s)) errors[f.name] = 'Enter a whole number, 0 or more.'
    else if (s && f.max && s.length > f.max) errors[f.name] = `Keep this under ${f.max} characters.`
  }
  return errors
}

export function Field({ f, value, onChange, error }) {
  const id = `field-${f.name}`
  const describedBy = [f.hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined
  const common = { id, 'aria-invalid': !!error, 'aria-describedby': describedBy }

  if (f.type === 'checkbox') {
    return (
      <div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} {...common} className="h-4 w-4 accent-[#4f7cff]" />{f.label}</label>
        {f.hint && <p id={`${id}-hint`} className="mt-1 text-xs text-mute">{f.hint}</p>}
      </div>
    )
  }
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm text-mute">{f.label}{f.required && <span className="text-white/60"> (required)</span>}</label>
      {f.type === 'select' ? (
        <select value={value} onChange={(e) => onChange(e.target.value)} {...common} className={inputClass}>
          <option value="">{f.required ? 'Choose…' : 'Not set'}</option>
          {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : f.type === 'textarea' || f.type === 'list' ? (
        <textarea rows={f.type === 'list' ? 3 : 4} value={value} onChange={(e) => onChange(e.target.value)} maxLength={f.max} {...common} className={inputClass} />
      ) : (
        <input type={f.type === 'url' ? 'url' : f.type === 'number' ? 'text' : f.type} inputMode={f.type === 'number' ? 'numeric' : undefined} value={value} onChange={(e) => onChange(e.target.value)} maxLength={f.max} {...common} className={inputClass} />
      )}
      {f.hint && <p id={`${id}-hint`} className="mt-1 text-xs text-mute">{f.hint}</p>}
      {error && <p id={`${id}-err`} role="alert" className="mt-1 text-sm text-red-400">{error}</p>}
    </div>
  )
}

export const primaryBtn = 'inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black transition hover:bg-white/85 active:scale-95 disabled:opacity-60'
export const ghostBtn = 'inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm transition hover:border-white/40 hover:bg-white/5 active:scale-95 disabled:opacity-60'
