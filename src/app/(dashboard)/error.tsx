'use client'

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <section className="panel">
    <h1>Could not load this page</h1>
    <p>Try again. If the problem continues, check that PostgreSQL is running.</p>
    <button onClick={reset}>Try again</button>
  </section>
}
