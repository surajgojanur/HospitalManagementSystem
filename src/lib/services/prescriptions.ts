import { z } from 'zod'
import { db } from '../db'
import { optionalText, requiredText } from '../validators'

export const prescriptionInput = z.object({
  diagnosisOrNotes: requiredText(600),
  items: z.array(z.object({
    medicineName: requiredText(100), dosage: requiredText(70), frequency: requiredText(70),
    duration: requiredText(70), instructions: optionalText(180),
  })).min(1).max(5),
})

export async function savePrescription(id: string, userId: string, input: z.infer<typeof prescriptionInput>) {
  return db.$transaction(async (tx) => {
    const appointment = await tx.appointment.findFirst({
      where: { id, doctor: { userId }, status: 'COMPLETED' },
      select: { id: true },
    })
    if (!appointment) return false
    const { diagnosisOrNotes, items } = input
    // The unique appointment ID gives each appointment one prescription.
    // Upsert locks that row before its medicine list is replaced in this transaction.
    const prescription = await tx.prescription.upsert({
      where: { appointmentId: id },
      create: { appointmentId: id, diagnosisOrNotes },
      update: { diagnosisOrNotes },
      select: { id: true },
    })
    await tx.prescriptionItem.deleteMany({ where: { prescriptionId: prescription.id } })
    await tx.prescriptionItem.createMany({
      data: items.map((item) => ({ ...item, prescriptionId: prescription.id })),
    })
    return true
  })
}
