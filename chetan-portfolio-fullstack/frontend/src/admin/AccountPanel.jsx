import { useState } from 'react'
import { admin } from './adminApi'
import { Field, primaryBtn } from './fields'

export default function AccountPanel({ me }) {
  const [v, setV] = useState({ name: '', email: '', password: '', role: 'admin' })
  const [errors, setErrors] = useState({})
  const [msg, setMsg] = useState({ type: '', text: '' })
  const [busy, setBusy] = useState(false)
  const set = (k) => (val) => setV((s) => ({ ...s, [k]: val }))

  async function submit(e) {
    e.preventDefault()
    const errs = {}
    if (v.name.trim().length < 2) errs.name = 'Enter a name.'
    if (!/^\S+@\S+\.\S+$/.test(v.email)) errs.email = 'Enter a valid email address.'
    if (v.password.length < 10 || !/[A-Za-z]/.test(v.password) || !/\d/.test(v.password)) errs.password = 'At least 10 characters, with a letter and a number.'
    setErrors(errs); setMsg({ type: '', text: '' })
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      await admin.register({ name: v.name.trim(), email: v.email.trim(), password: v.password, role: v.role })
      setMsg({ type: 'ok', text: `${v.email.trim()} can now sign in.` }); setV({ name: '', email: '', password: '', role: 'admin' })
    } catch (err) { setMsg({ type: 'error', text: err.message }) }
    finally { setBusy(false) }
  }

  return (
    <div className="max-w-md">
      <h2 className="font-display text-2xl font-semibold">Account</h2>
      {me ? <p className="mt-3 text-white/80">Signed in as <strong className="font-semibold">{me.name}</strong> ({me.email}), role: {me.role}.</p> : <p className="mt-3 text-mute">Loading…</p>}
      {me?.role === 'superadmin' ? (
        <form onSubmit={submit} noValidate className="mt-8 space-y-4">
          <h3 className="font-display text-lg font-semibold">Add another admin</h3>
          <Field f={{ name: 'a-name', label: 'Name', type: 'text' }} value={v.name} onChange={set('name')} error={errors.name} />
          <Field f={{ name: 'a-email', label: 'Email', type: 'email' }} value={v.email} onChange={set('email')} error={errors.email} />
          <Field f={{ name: 'a-password', label: 'Temporary password', type: 'password', hint: 'At least 10 characters, with a letter and a number.' }} value={v.password} onChange={set('password')} error={errors.password} />
          <Field f={{ name: 'a-role', label: 'Role', type: 'select', options: ['admin', 'superadmin'], required: true }} value={v.role} onChange={set('role')} />
          <div aria-live="polite">{msg.text && <p role={msg.type === 'error' ? 'alert' : undefined} className={`text-sm ${msg.type === 'ok' ? 'text-emerald-400' : 'text-red-400'}`}>{msg.text}</p>}</div>
          <button disabled={busy} className={primaryBtn}>{busy ? 'Adding…' : 'Add admin'}</button>
        </form>
      ) : me && <p className="mt-6 text-sm text-mute">Only a superadmin can add other admins.</p>}
    </div>
  )
}
