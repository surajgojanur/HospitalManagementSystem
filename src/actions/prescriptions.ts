'use server'

import { revalidatePath } from 'next/cache'
import { requireUser } from '@/lib/permissions'
import { prescriptionInput, savePrescription } from '@/lib/services/prescriptions'
import { recordId } from '@/lib/validators'
import { databaseError, validationError, type ActionResult } from '@/lib/action-result'

export async function writePrescription(id: string, _state: ActionResult, data: FormData): Promise<ActionResult> {
  const user = await requireUser(['DOCTOR'])
  if (!recordId.safeParse(id).success) return { error: 'Invalid appointment.' }
  const count = Number(data.get('itemCount'))
  if (!Number.isInteger(count) || count < 1 || count > 5) return { error: 'Use one to five medicine rows.' }
  const items = Array.from({ length: count }, (_, index) => Object.fromEntries(
    ['medicineName', 'dosage', 'frequency', 'duration', 'instructions'].map((name) =>
      [name, data.get('items.' + index + '.' + name)]),
  ))
  const parsed = prescriptionInput.safeParse({ diagnosisOrNotes: data.get('diagnosisOrNotes'), items })
  if (!parsed.success) return validationError(parsed.error)
  try {
    const saved = await savePrescription(id, user.id, parsed.data)
    if (!saved) return { error: 'You can only prescribe for your own completed appointments.' }
  } catch {
    return databaseError('save prescription')
  }
  revalidatePath('/appointments/' + id)
  return { success: 'Prescription saved.' }
}
