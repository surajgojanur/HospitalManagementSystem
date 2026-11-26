import { Prisma } from '@/generated/prisma/client'
import { db } from '../db'

export async function createInvoice(appointmentId: string) {
  const appointment = await db.appointment.findUnique({
    where: { id: appointmentId },
    select: { status: true, doctor: { select: { consultationFeePaise: true } } },
  })
  if (appointment?.status !== 'COMPLETED') return { error: 'Only completed appointments can be invoiced.' }
  const amountPaise = appointment.doctor.consultationFeePaise
  if (amountPaise <= 0) return { error: 'An invoice requires a positive consultation fee.' }
  try {
    return await db.invoice.create({ data: { appointmentId, amountPaise }, select: { id: true } })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return { error: 'This appointment already has an invoice.' }
    }
    throw error
  }
}

export async function payInvoice(id: string) {
  // Only the first write sets paidAt. Concurrent or repeated submissions
  // see the paid record and leave its original timestamp in place.
  const updated = await db.invoice.updateMany({
    where: { id, status: 'UNPAID' }, data: { status: 'PAID', paidAt: new Date() },
  })
  return updated.count > 0 || !!(await db.invoice.findUnique({ where: { id }, select: { id: true } }))
}
