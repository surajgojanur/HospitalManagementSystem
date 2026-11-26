import { PageHeader } from '@/components/PageHeader'
import { StatsCards } from '@/components/StatsCards'
import { money } from '@/lib/dates'
import { requireUser } from '@/lib/permissions'
import { reportSummary } from '@/lib/services/reports'

export default async function ReportsPage() {
  await requireUser(['ADMIN'])
  const report = await reportSummary()
  const rows = [
    { label: 'Scheduled appointments', value: report.appointments.SCHEDULED },
    { label: 'Completed appointments', value: report.appointments.COMPLETED },
    { label: 'Cancelled appointments', value: report.appointments.CANCELLED },
    { label: 'Paid invoices', value: report.invoices.PAID },
    { label: 'Unpaid invoices', value: report.invoices.UNPAID },
  ]
  return <>
    <PageHeader title="Reports" description="All-time totals from the hospital database." />
    <StatsCards values={[
      { label: 'Total patients', value: report.totalPatients },
      { label: 'Total doctors', value: report.totalDoctors },
      { label: 'Paid revenue', value: money(report.revenuePaise) },
    ]} />
    <section className="panel table-scroll">
      <h2>Workflow totals</h2>
      <table><thead><tr><th>Metric</th><th>Count</th></tr></thead>
        <tbody>{rows.map(({ label, value }) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}</tbody>
      </table>
    </section>
  </>
}
