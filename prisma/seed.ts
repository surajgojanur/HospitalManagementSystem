import { hash } from 'bcryptjs'
import { bookingKey } from '../src/lib/dates'
import { db } from '../src/lib/db'


async function seed() {
  const password = process.env.SEED_PASSWORD
  if (!password || password.length < 8 || Buffer.byteLength(password) > 72) {
    throw new Error('Set SEED_PASSWORD to at least 8 characters and at most 72 bytes.')
  }
  const passwordHash = await hash(password, 12)
  await db.$transaction(async (tx) => {
    for (const [email, name, role] of [
      ['admin@hospital.test', 'Asha Demo', 'ADMIN'],
      ['reception@hospital.test', 'Ravi Demo', 'RECEPTIONIST'],
      ['doctor.a@hospital.test', 'Dr. Meera Demo', 'DOCTOR'],
      ['doctor.b@hospital.test', 'Dr. Kabir Demo', 'DOCTOR'],
    ] as const) {
      await tx.user.upsert({ where: { email }, create: { email, name, role, passwordHash }, update: { passwordHash } })
    }
    for (const [id, email, specialization, consultationFeePaise] of [
      ['demo-doctor-a', 'doctor.a@hospital.test', 'General Medicine', 60000],
      ['demo-doctor-b', 'doctor.b@hospital.test', 'Dermatology', 80000],
    ] as const) {
      const user = await tx.user.findUniqueOrThrow({ where: { email } })
      await tx.doctor.upsert({ where: { userId: user.id }, create: { id, userId: user.id, specialization, consultationFeePaise }, update: {} })
    }
    for (const [index, name] of ['Anika Example', 'Dev Example', 'Isha Example', 'Nikhil Example'].entries()) {
      const id = 'demo-patient-' + (index + 1)
      await tx.patient.upsert({ where: { id }, update: {}, create: {
        id, name, dateOfBirth: new Date(Date.UTC(1995 + index, 0, 10)), phone: '000000000' + index,
      } })
    }
    const start = new Date()
    start.setUTCHours(4, 30, 0, 0)
    for (const [index, status] of (['COMPLETED', 'COMPLETED', 'CANCELLED', 'SCHEDULED', 'SCHEDULED'] as const).entries()) {
      const scheduledAt = new Date(start.getTime() + (index - 2) * 86_400_000)
      const id = 'demo-appointment-' + (index + 1)
      const doctorId = index % 2 ? 'demo-doctor-b' : 'demo-doctor-a'
      await tx.appointment.upsert({ where: { id }, update: {}, create: {
        id, doctorId, patientId: 'demo-patient-' + (index % 4 + 1), scheduledAt, status,
        bookingKey: status === 'CANCELLED' ? null : bookingKey(doctorId, scheduledAt),
      } })
    }
    await tx.prescription.upsert({ where: { appointmentId: 'demo-appointment-1' }, update: {}, create: {
      appointmentId: 'demo-appointment-1', diagnosisOrNotes: 'Fictional classroom example.',
      items: { create: { medicineName: 'Demo item', dosage: 'Example dose', frequency: 'Example frequency', duration: 'Example duration' } },
    } })
    for (const [appointmentId, amountPaise, status] of [
      ['demo-appointment-1', 60000, 'PAID'], ['demo-appointment-2', 80000, 'UNPAID'],
    ] as const) {
      await tx.invoice.upsert({ where: { appointmentId }, update: {}, create: {
        appointmentId, amountPaise, status, paidAt: status === 'PAID' ? new Date() : null,
      } })
    }
  })
  console.log('Seeded fictional hospital records.')
}

seed().catch((error: unknown) => {
  console.error('Seed failed.', error instanceof Error ? error.message : 'Unknown error')
  process.exitCode = 1
}).finally(() => db.$disconnect())
