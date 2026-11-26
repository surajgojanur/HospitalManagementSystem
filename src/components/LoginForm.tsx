'use client'

import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { useState, useSyncExternalStore, type FormEvent } from 'react'

const subscribe = () => () => {}

export function LoginForm() {
  const router = useRouter()
  // Wait for React to attach the submit handler before enabling sign-in.
  const ready = useSyncExternalStore(subscribe, () => true, () => false)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setPending(true)
    setError('')
    try {
      const result = await signIn('credentials', {
        email: String(fields.get('email')).trim(), password: fields.get('password'), redirect: false,
      })
      if (result?.ok) {
        router.replace('/dashboard')
        router.refresh()
        return
      }
      setError(result?.error === 'CredentialsSignin' ? 'Email or password is incorrect.' : 'Sign-in is temporarily unavailable.')
    } catch {
      setError('Could not reach the server. Try again.')
    }
    setPending(false)
  }

  return <form method="post" onSubmit={submit}>
    <label className="field">Email<input name="email" type="email" autoComplete="username" required maxLength={254} /></label>
    <label className="field">Password<input name="password" type="password" autoComplete="current-password" required maxLength={72} /></label>
    {error && <p className="error" role="alert">{error}</p>}
    <p><button disabled={!ready || pending}>{pending ? 'Signing in…' : 'Sign in'}</button></p>
  </form>
}
