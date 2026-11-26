'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { requireUser } from '@/lib/permissions'
import { deskRoles } from '@/lib/roles'
import { patientInput, recordId } from '@/lib/validators'
import { databaseError, validationError, type ActionResult } from '@/lib/action-result'

export async function savePatient(id: string | null, _state: ActionResult, data: FormData): Promise<ActionResult> {
  await requireUser(deskRoles)
  if (id !== null && !recordId.safeParse(id).success) return { error: 'Invalid patient record.' }
  const parsed = patientInput.safeParse(Object.fromEntries(data))
  if (!parsed.success) return validationError(parsed.error)

  let newId: string | undefined
  try {
    if (id === null) {
      const patient = await db.patient.create({ data: parsed.data })
      newId = patient.id
    } else {
      const result = await db.patient.updateMany({ where: { id }, data: parsed.data })
      if (!result.count) return { error: 'Patient record was not found.' }
    }
  } catch {
    return databaseError('save patient')
  }
  revalidatePath('/patients')
  revalidatePath('/dashboard')
  if (newId) redirect('/patients/' + newId + '?created=1')
  revalidatePath('/patients/' + id)
  return { success: 'Patient details saved.' }
}
