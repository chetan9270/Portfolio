import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, ArrowLeft } from 'lucide-react'
import { admin } from './adminApi'
import { RESOURCES } from './resources'
import { Field, toForm, toPayload, validate, primaryBtn, ghostBtn } from './fields'

function ResourceForm({ cfg, item, onSave, onCancel }) {
  const all = [...cfg.fields, ...(cfg.advanced || [])]
  const [form, setForm] = useState(() => toForm(all, item || {}))
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState('')
  const isNew = !item

  async function submit(e) {
    e.preventDefault()
    const errs = validate(all, form)
    setErrors(errs); setFormError('')
    if (Object.keys(errs).length) { setFormError('Fix the highlighted fields and save again.'); return }
    setBusy(true)
    try { await onSave(toPayload(all, form, isNew ? 'create' : 'update')) }
    catch (err) {
      // Show the backend's field-level messages next to the right inputs.
      const fieldErrors = Object.fromEntries((err.errors || []).filter((x) => all.some((f) => f.name === x.field)).map((x) => [x.field, x.message]))
      setErrors(fieldErrors)
      setFormError(Object.keys(fieldErrors).length ? 'Fix the highlighted fields and save again.' : err.message)
      setBusy(false)
    }
  }

  const set = (name) => (value) => setForm((f) => ({ ...f, [name]: value }))
  const render = (f) => <Field key={f.name} f={f} value={form[f.name]} onChange={set(f.name)} error={errors[f.name]} />

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <button type="button" onClick={onCancel} className="inline-flex items-center gap-1.5 text-sm text-mute hover:text-white"><ArrowLeft size={14} aria-hidden />Back to the list</button>
      <h3 className="font-display text-2xl font-semibold">{isNew ? `Add ${cfg.singular}` : `Edit ${cfg.singular}`}</h3>
      {cfg.fields.map(render)}
      {cfg.advanced && (
        <details className="rounded-2xl border border-line p-4">
          <summary className="cursor-pointer text-sm font-medium">{cfg.advancedLabel}</summary>
          <div className="mt-4 space-y-4">{cfg.advanced.map(render)}</div>
        </details>
      )}
      {formError && <p role="alert" className="text-sm text-red-400">{formError}</p>}
      <div className="flex gap-3">
        <button disabled={busy} className={primaryBtn}>{busy ? 'Saving…' : isNew ? `Add ${cfg.singular}` : 'Save changes'}</button>
        <button type="button" onClick={onCancel} className={ghostBtn}>Cancel</button>
      </div>
    </form>
  )
}

export default function ResourceManager({ resource, onChanged }) {
  const cfg = RESOURCES[resource]
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null) // null | 'new' | item
  const [notice, setNotice] = useState('')
  const [confirmId, setConfirmId] = useState(null)

  const load = async () => {
    try { setItems((await admin.list(cfg.path)).data); setError('') }
    catch (e) { setError(e.message) }
  }
  useEffect(() => { load() }, [])

  async function save(payload) {
    if (editing === 'new') await admin.create(cfg.path, payload)
    else await admin.update(cfg.path, editing._id, payload)
    setNotice(editing === 'new' ? `Added. It is now live on the site.` : 'Saved.')
    setEditing(null); onChanged(); load()
  }

  async function remove(item) {
    try { await admin.remove(cfg.path, item._id); setNotice('Deleted.'); setConfirmId(null); onChanged(); load() }
    catch (e) { setNotice(''); setError(e.message) }
  }

  if (editing) return <ResourceForm cfg={cfg} item={editing === 'new' ? null : editing} onSave={save} onCancel={() => setEditing(null)} />

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold">{cfg.label}</h2>
        <button onClick={() => { setNotice(''); setEditing('new') }} className={primaryBtn}><Plus size={16} aria-hidden />Add {cfg.singular}</button>
      </div>
      <div aria-live="polite">{notice && <p className="mb-4 text-sm text-emerald-400">{notice}</p>}</div>
      {error && <p role="alert" className="mb-4 text-sm text-red-400">{error}</p>}
      {items === null && !error && <p className="text-mute">Loading…</p>}
      {items?.length === 0 && <p className="rounded-2xl border border-dashed border-line p-8 text-center text-mute">No {cfg.label.toLowerCase()} yet. Add the first one.</p>}
      <ul className="space-y-3">
        {items?.map((it) => (
          <li key={it._id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-panel p-4">
            <div className="min-w-0">
              <p className="truncate font-medium">{cfg.title(it)}</p>
              {cfg.subtitle(it) && <p className="truncate text-sm text-mute">{cfg.subtitle(it)}</p>}
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => { setNotice(''); setEditing(it) }} className={ghostBtn} aria-label={`Edit ${cfg.title(it)}`}><Pencil size={14} aria-hidden />Edit</button>
              {confirmId === it._id
                ? <>
                    <button onClick={() => remove(it)} className="inline-flex items-center gap-2 rounded-full bg-red-500/90 px-4 py-2 text-sm font-medium text-white hover:bg-red-500" aria-label={`Confirm deleting ${cfg.title(it)}`}>Delete for good</button>
                    <button onClick={() => setConfirmId(null)} className={ghostBtn}>Keep</button>
                  </>
                : <button onClick={() => setConfirmId(it._id)} className={ghostBtn} aria-label={`Delete ${cfg.title(it)}`}><Trash2 size={14} aria-hidden />Delete</button>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
