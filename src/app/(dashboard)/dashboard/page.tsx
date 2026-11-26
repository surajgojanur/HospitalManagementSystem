import Link from 'next/link'
import { AppointmentTable } from '@/components/AppointmentTable'
import { PageHeader } from '@/components/PageHeader'
import { StatsCards } from '@/components/StatsCards'
import { money } from '@/lib/dates'
import { requireUser } from '@/lib/permissions'
import { listAppointments } from '@/lib/services/appointments'
import { appointmentCounts, reportSummary } from '@/lib/services/reports'

export default async function Dashboard() {
  const user = await requireUser()
  const [recent, counts, report] = await Promise.all([
    listAppointments(user, {}, 5),
    user.role === 'ADMIN' ? null : appointmentCounts(user),
    user.role === 'ADMIN' ? reportSummary() : null,
  ])
  const appointments = report?.appointments ?? counts!
  return <>
    <PageHeader title="Dashboard" description={'Welcome, ' + user.name}>
      {user.role === 'ADMIN' && <Link href="/reports">View reports</Link>}
    </PageHeader>
    <StatsCards values={[
      { label: 'Scheduled', value: appointments.SCHEDULED },
      { label: 'Completed', value: appointments.COMPLETED },
      { label: 'Cancelled', value: appointments.CANCELLED },
      ...(report ? [
        { label: 'Patients', value: report.totalPatients },
        { label: 'Doctors', value: report.totalDoctors },
        { label: 'Paid invoices', value: report.invoices.PAID },
        { label: 'Unpaid invoices', value: report.invoices.UNPAID },
        { label: 'Paid revenue', value: money(report.revenuePaise) },
      ] : []),
    ]} />
    <section className="panel">
      <h2>{user.role === 'DOCTOR' ? 'My recent appointments' : 'Recent appointments'}</h2>
      <AppointmentTable appointments={recent} />
      <p className="form-result"><Link href="/appointments">View all appointments</Link></p>
    </section>
  </>
}
