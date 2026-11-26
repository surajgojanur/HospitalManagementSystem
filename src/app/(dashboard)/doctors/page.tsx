import { PageHeader } from '@/components/PageHeader'
import { db } from '@/lib/db'
import { money } from '@/lib/dates'
import { requireUser } from '@/lib/permissions'

export default async function DoctorsPage() {
  await requireUser()
  const doctors = await db.doctor.findMany({
    orderBy: { user: { name: 'asc' } },
    select: { id: true, specialization: true, consultationFeePaise: true, user: { select: { name: true } } },
  })
  return <><PageHeader title="Doctors" />
    <section className="panel table-scroll" aria-label="Doctor list">
      {!doctors.length ? <p>No doctors have been added yet.</p> : <table>
        <thead><tr><th>Name</th><th>Specialization</th><th>Consultation fee</th></tr></thead>
        <tbody>{doctors.map((doctor) => <tr key={doctor.id}>
          <td>{doctor.user.name}</td><td>{doctor.specialization}</td><td>{money(doctor.consultationFeePaise)}</td>
        </tr>)}</tbody>
      </table>}
    </section>
  </>
}
