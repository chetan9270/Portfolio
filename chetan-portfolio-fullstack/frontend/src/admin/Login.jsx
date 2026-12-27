import { useState } from 'react'
import { admin, tokenStore } from './adminApi'
import { Field, primaryBtn } from './fields'

const PASSWORD_HINT = 'At least 10 characters, with a letter and a number.'

export default function Login({ onSignedIn, notice }) {
  const [mode, setMode] = useState('login') // 'login' | 'setup' (create the very first admin)
  const [v, setV] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const setup = mode === 'setup'
  const set = (k) => (val) => setV((s) => ({ ...s, [k]: val }))

  async function submit(e) {
    e.preventDefault()
    const errs = {}
    if (setup && v.name.trim().length < 2) errs.name = 'Enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(v.email)) errs.email = 'Enter a valid email address.'
    if (!v.password) errs.password = 'Enter your password.'
    else if (setup && (v.password.length < 10 || !/[A-Za-z]/.test(v.password) || !/\d/.test(v.password))) errs.password = PASSWORD_HINT
    setErrors(errs); setError('')
    if (Object.keys(errs).length) return

    setBusy(true)
    try {
      if (setup) await admin.register({ name: v.name.trim(), email: v.email.trim(), password: v.password })
      const r = await admin.login(v.email.trim(), v.password)
      tokenStore.set(r.data.token)
      onSignedIn(r.data.token)
    } catch (err) {
      setError(setup && err.status === 401
        ? 'An admin already exists. Use "Sign in" instead, or ask a superadmin to add you.'
        : err.message)
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-6">
      <form onSubmit={submit} noValidate className="w-full max-w-sm space-y-4 rounded-3xl border border-line bg-panel p-8">
        <h1 className="font-display text-2xl font-semibold">{setup ? 'Create the first admin' : 'Admin sign in'}</h1>
        {notice && <p role="status" className="text-sm text-amber-300">{notice}</p>}
        {setup && <Field f={{ name: 'name', label: 'Name', type: 'text' }} value={v.name} onChange={set('name')} error={errors.name} />}
        <Field f={{ name: 'email', label: 'Email', type: 'email' }} value={v.email} onChange={set('email')} error={errors.email} />
        <Field f={{ name: 'password', label: 'Password', type: 'password', hint: setup ? PASSWORD_HINT : undefined }} value={v.password} onChange={set('password')} error={errors.password} />
        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        <button disabled={busy} className={`${primaryBtn} w-full justify-center`}>{busy ? 'Please wait…' : setup ? 'Create admin and sign in' : 'Sign in'}</button>
        <p className="text-center text-sm text-mute">
          {setup
            ? <>Already have an account? <button type="button" onClick={() => { setMode('login'); setError('') }} className="text-white underline underline-offset-4">Sign in</button></>
            : <>First time here? <button type="button" onClick={() => { setMode('setup'); setError('') }} className="text-white underline underline-offset-4">Create the first admin</button></>}
        </p>
        {setup && <p className="text-xs text-mute">This works only while no admin exists. After that, the backend locks registration.</p>}
        <a href="#home" className="block text-center text-sm text-mute hover:text-white">Back to the site</a>
      </form>
    </main>
  )
}
