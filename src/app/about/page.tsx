import Link from 'next/link'

export default function About() {
  return <main className="public-page panel">
    <h1>Hospital Management System</h1>
    <p>A college assignment that models patient registration, appointment scheduling, prescriptions, billing and reporting with fictional records.</p>
    <p>Built with Next.js, TypeScript, PostgreSQL, Prisma, NextAuth.js and Server-Sent Events.</p>
    <Link href="/login">Staff sign in</Link>
  </main>
}
