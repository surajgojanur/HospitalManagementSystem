import type { Session } from 'next-auth'
import { Prisma } from '@/generated/prisma/client'
import type { AppointmentStatus } from '@/generated/prisma/enums'
import { db } from '../db'
import { bookingKey, dayRange, indiaInput, slotDate } from '../dates'

export function appointmentScope(user: Session['user']): Prisma.AppointmentWhereInput {
  return user.role === 'DOCTOR' ? { doctor: { userId: user.id } } : {}
}

export function appointmentDateWhere(date?: string) {
  return date ? { scheduledAt: dayRange(date) } : {}
}

export function listAppointments(user: Session['user'], filters: { status?: AppointmentStatus; date?: string } = {}, take?: number) {
  return db.appointment.findMany({
    where: { ...appointmentScope(user), status: filters.status, ...appointmentDateWhere(filters.date) },
    select: {
      id: true, scheduledAt: true, status: true,
      patient: { select: { name: true } },
      doctor: { select: { user: { select: { name: true } } } },
    },
    orderBy: [{ scheduledAt: take ? 'desc' : 'asc' }, { id: 'asc' }],
    take,
  })
}

export async function findAppointment(user: Session['user'], id: string) {
  const appointment = await db.appointment.findFirst({
    where: { id, ...appointmentScope(user) },
    select: {
      id: true, scheduledAt: true, status: true, reason: true, patientId: true, doctorId: true,
      patient: { select: { name: true, dateOfBirth: true } },
      doctor: { select: { user: { select: { name: true } } } },
    },
  })
  if (!appointment) return null
  const [invoice, prescription, fee] = await Promise.all([
    user.role !== 'DOCTOR' && appointment.status === 'COMPLETED'
      ? db.invoice.findUnique({ where: { appointmentId: id }, select: { id: true } }) : null,
    user.role !== 'RECEPTIONIST' && appointment.status === 'COMPLETED'
      ? db.prescription.findUnique({ where: { appointmentId: id }, include: { items: { orderBy: { id: 'asc' } } } }) : null,
    user.role !== 'DOCTOR' && appointment.status === 'COMPLETED'
      ? db.doctor.findUnique({ where: { id: appointment.doctorId }, select: { consultationFeePaise: true } }) : null,
  ])
  return { ...appointment, invoice, prescription, consultationFeePaise: fee?.consultationFeePaise }
}

export async function saveBooking(input: { patientId: string; doctorId: string; scheduledAt: Date; reason: string | null }, id: string | null) {
  const [patient, doctor] = await Promise.all([
    db.patient.findUnique({ where: { id: input.patientId }, select: { id: true } }),
    db.doctor.findUnique({ where: { id: input.doctorId }, select: { id: true } }),
  ])
  if (!patient || !doctor) return { error: 'Choose an existing patient and doctor.' }
  const data = { ...input, bookingKey: bookingKey(input.doctorId, input.scheduledAt) }
  try {
    if (!id) return { id: (await db.appointment.create({ data, select: { id: true } })).id }
    // The status predicate is part of the UPDATE, so a concurrent completion
    // or cancellation cannot be overwritten by a reschedule.
    const result = await db.appointment.updateMany({
      where: { id, patientId: input.patientId, status: 'SCHEDULED' },
      data: { doctorId: data.doctorId, scheduledAt: data.scheduledAt, reason: data.reason, bookingKey: data.bookingKey },
    })
    return result.count ? { id } : { error: 'Only scheduled appointments can be rescheduled.' }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return { error: 'This doctor already has an appointment at that time.' }
    }
    throw error
  }
}

export function changeAppointmentStatus(user: Session['user'], id: string, status: 'COMPLETED' | 'CANCELLED') {
  return db.appointment.updateMany({
    where: { id, status: 'SCHEDULED', ...appointmentScope(user) },
    data: status === 'CANCELLED' ? { status, bookingKey: null } : { status },
  })
}

export async function availableSlots(doctorId: string, date: string) {
  const busy = await db.appointment.findMany({
    where: { doctorId, bookingKey: { not: null }, ...appointmentDateWhere(date) },
    select: { scheduledAt: true },
  })
  const occupied = new Set(busy.map(({ scheduledAt }) => indiaInput(scheduledAt)))
  const now = Date.now()
  return Array.from({ length: 48 }, (_, index) => {
    const time = String(Math.floor(index / 2)).padStart(2, '0') + (index % 2 ? ':30' : ':00')
    return { value: date + 'T' + time, label: time + ' IST' }
  }).filter(({ value }) => slotDate(value)!.getTime() > now && !occupied.has(value))
}
