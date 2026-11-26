import type { Session } from 'next-auth'
import { db } from '../db'
import { appointmentScope } from './appointments'

export async function appointmentCounts(user: Session['user']) {
  const groups = await db.appointment.groupBy({
    by: ['status'], where: appointmentScope(user), _count: { _all: true },
  })
  const counts = { SCHEDULED: 0, COMPLETED: 0, CANCELLED: 0 }
  for (const group of groups) counts[group.status] = group._count._all
  return counts
}

export async function reportSummary() {
  const [totalPatients, totalDoctors, appointmentGroups, invoiceGroups] = await Promise.all([
    db.patient.count(),
    db.doctor.count(),
    db.appointment.groupBy({ by: ['status'], _count: { _all: true } }),
    db.invoice.groupBy({ by: ['status'], _count: { _all: true }, _sum: { amountPaise: true } }),
  ])
  const appointments = { SCHEDULED: 0, COMPLETED: 0, CANCELLED: 0 }
  for (const group of appointmentGroups) appointments[group.status] = group._count._all
  const paid = invoiceGroups.find(({ status }) => status === 'PAID')
  const unpaid = invoiceGroups.find(({ status }) => status === 'UNPAID')
  return {
    totalPatients, totalDoctors, appointments,
    invoices: { PAID: paid?._count._all ?? 0, UNPAID: unpaid?._count._all ?? 0 },
    revenuePaise: paid?._sum.amountPaise ?? 0,
  }
}
