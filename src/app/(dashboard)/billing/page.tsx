import Link from 'next/link'
import { markInvoicePaid } from '@/actions/invoices'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import { ActionForm } from '@/components/forms/ActionForm'
import { db } from '@/lib/db'
import { money, showTime } from '@/lib/dates'
import { requireUser } from '@/lib/permissions'
import { deskRoles } from '@/lib/roles'

export default async function BillingPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireUser(deskRoles)
  const { saved } = await searchParams
  const invoices = await db.invoice.findMany({
    orderBy: { createdAt: 'desc' },
    include: { appointment: { select: { patient: { select: { name: true } }, doctor: { select: { user: { select: { name: true } } } } } } },
  })
  return <><PageHeader title="Billing" description="Create an invoice from the details of a completed appointment.">
    <Link href="/appointments?status=COMPLETED">Completed appointments</Link>
  </PageHeader>
    <section className="panel table-scroll" aria-label="Invoices">
      {(saved === 'created' || saved === 'paid') && <p role="status" className="success">{saved === 'created' ? 'Invoice created.' : 'Invoice marked paid.'}</p>}
      {!invoices.length ? <p>No invoices have been created yet.</p> : <table>
        <thead><tr><th>Patient</th><th>Doctor</th><th>Amount</th><th>Status</th><th>Paid at</th><th>Payment</th></tr></thead>
        <tbody>{invoices.map((invoice) => <tr key={invoice.id} id={'invoice-' + invoice.id}>
          <td><Link href={'/appointments/' + invoice.appointmentId}>{invoice.appointment.patient.name}</Link></td>
          <td>{invoice.appointment.doctor.user.name}</td><td>{money(invoice.amountPaise)}</td>
          <td><StatusBadge status={invoice.status} /></td>
          <td>{invoice.paidAt ? showTime(invoice.paidAt) : '—'}</td>
          <td>{invoice.status === 'UNPAID'
            ? <ActionForm action={markInvoicePaid.bind(null, invoice.id)}><button>Mark paid</button></ActionForm>
            : '—'}</td>
        </tr>)}</tbody>
      </table>}
    </section>
  </>
}
