'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { requireUser } from '@/lib/permissions'
import { publishAppointmentChange } from '@/lib/events'
import { deskRoles } from '@/lib/roles'
import { futureSlot, optionalText, recordId } from '@/lib/validators'
import { changeAppointmentStatus, saveBooking } from '@/lib/services/appointments'
import { databaseError, validationError, type ActionResult } from '@/lib/action-result'

const bookingInput = z.object({
  patientId: recordId, doctorId: recordId,
  scheduledAt: futureSlot, reason: optionalText(180),
})

function refreshAppointmentPages(id: string) {
  // Publish only after the awaited database write has committed.
  publishAppointmentChange(id)
  revalidatePath('/appointments')
  revalidatePath('/appointments/' + id)
  revalidatePath('/dashboard')
  revalidatePath('/reports')
}

export async function bookAppointment(id: string | null, _state: ActionResult, data: FormData): Promise<ActionResult> {
  await requireUser(deskRoles)
  if (id !== null && !recordId.safeParse(id).success) return { error: 'Invalid appointment.' }
  const parsed = bookingInput.safeParse(Object.fromEntries(data))
  if (!parsed.success) return validationError(parsed.error)
  let savedId: string
  try {
    const result = await saveBooking(parsed.data, id)
    if (!result.id) return { error: result.error }
    savedId = result.id
  } catch {
    return databaseError('save appointment')
  }
  refreshAppointmentPages(savedId)
  redirect('/appointments/' + savedId + (id ? '?saved=rescheduled' : '?saved=scheduled'))
}

export async function updateAppointmentStatus(
  id: string, _state: ActionResult, data: FormData,
): Promise<ActionResult> {
  const status = z.enum(['COMPLETED', 'CANCELLED']).safeParse(data.get('status'))
  const user = await requireUser(status.data === 'CANCELLED' ? deskRoles : undefined)
  if (!status.success || !recordId.safeParse(id).success) return { error: 'Invalid appointment or status.' }
  try {
    const result = await changeAppointmentStatus(user, id, status.data)
    if (!result.count) return { error: 'No scheduled appointment is available to update.' }
  } catch {
    return databaseError('update appointment status')
  }
  refreshAppointmentPages(id)
  redirect('/appointments/' + id + '?saved=' + status.data.toLowerCase())
}
