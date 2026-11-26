import Link from 'next/link'
import { PageHeader } from '@/components/PageHeader'
import { requireUser } from '@/lib/permissions'
import { deskRoles } from '@/lib/roles'
import { searchPatients } from '@/lib/services/patients'

export default async function PatientsPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  await requireUser(deskRoles)
  const { q } = await searchParams
  const query = typeof q === 'string' ? q.trim().slice(0, 100) : ''
  const patients = await searchPatients(query)
  return <>
    <PageHeader title="Patients"><Link href="/patients/new" className="button">Register patient</Link></PageHeader>
    <form className="panel actions">
      <label className="field">Search by name or phone<input name="q" defaultValue={query} maxLength={100} type="search" /></label>
      <button>Search</button>{query && <Link href="/patients">Clear search</Link>}
    </form>
    <section className="panel table-scroll" aria-label="Patient list">
      {!patients.length ? <p>No patients match your search.</p> : <table>
        <thead><tr><th>Name</th><th>Phone</th><th>Email</th></tr></thead>
        <tbody>{patients.map((patient) => <tr key={patient.id}>
          <td><Link href={'/patients/' + patient.id}>{patient.name}</Link></td><td>{patient.phone}</td><td>{patient.email ?? '—'}</td>
        </tr>)}</tbody>
      </table>}
    </section>
  </>
}
