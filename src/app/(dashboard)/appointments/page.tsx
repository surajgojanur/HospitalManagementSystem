import Link from 'next/link'
import { AppointmentTable } from '@/components/AppointmentTable'
import { PageHeader } from '@/components/PageHeader'
import { requireUser } from '@/lib/permissions'
import { appointmentFilters, appointmentStatuses } from '@/lib/appointment-filters'
import { listAppointments } from '@/lib/services/appointments'

export default async function AppointmentsPage({ searchParams }: {
  searchParams: Promise<{ status?: string; date?: string }>
}) {
  const user = await requireUser()
  const { status, date } = await searchParams
  const filters = appointmentFilters.safeParse({ status: status || undefined, date: date || undefined })
  const appointments = filters.success ? await listAppointments(user, filters.data) : []
  return <>
    <PageHeader title={user.role === 'DOCTOR' ? 'My appointments' : 'Appointments'}>
      {user.role !== 'DOCTOR' && <Link className="button" href="/appointments/new">Schedule appointment</Link>}
    </PageHeader>
    <form className="panel actions">
      <label className="field">Status<select name="status" defaultValue={status ?? ''}>
        <option value="">All statuses</option>
        {appointmentStatuses.map((value) => <option key={value} value={value}>{value.toLowerCase()}</option>)}
      </select></label>
      <label className="field">Date (IST)<input type="date" name="date" defaultValue={date ?? ''} /></label>
      <button>Filter</button><Link href="/appointments">Clear</Link>
    </form>
    <section className="panel" aria-label="Appointment list">
      {filters.success ? <AppointmentTable appointments={appointments} /> : <p className="error" role="alert">Choose a valid status and date.</p>}
    </section>
  </>
}
