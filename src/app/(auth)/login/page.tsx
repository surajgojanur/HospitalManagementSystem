import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { LoginForm } from '@/components/LoginForm'

export default async function LoginPage() {
  if (await getSession()) redirect('/dashboard')
  return <main className="public-page panel">
    <p className="muted">Hospital Management System</p>
    <h1>Staff sign in</h1>
    <LoginForm />
    <Link href="/about">About this project</Link>
  </main>
}
