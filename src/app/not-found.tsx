import Link from 'next/link'

export default function NotFound() {
  return <section className="public-page panel">
    <h1>Page unavailable</h1>
    <p>This page may be missing or unavailable to your staff role.</p>
    <Link href="/dashboard">Go to dashboard</Link>
  </section>
}
