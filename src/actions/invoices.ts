'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireUser } from '@/lib/permissions'
import { deskRoles } from '@/lib/roles'
import { recordId } from '@/lib/validators'
import { createInvoice, payInvoice } from '@/lib/services/billing'
import { databaseError, type ActionResult } from '@/lib/action-result'

export async function issueInvoice(appointmentId: string): Promise<ActionResult> {
  await requireUser(deskRoles)
  if (!recordId.safeParse(appointmentId).success) return { error: 'Invalid appointment.' }
  let id: string
  try {
    const invoice = await createInvoice(appointmentId)
    if ('error' in invoice) return { error: invoice.error }
    id = invoice.id
  } catch {
    return databaseError('issue invoice')
  }
  revalidatePath('/appointments/' + appointmentId)
  revalidatePath('/billing')
  revalidatePath('/reports')
  redirect('/billing?saved=created#invoice-' + id)
}

export async function markInvoicePaid(id: string): Promise<ActionResult> {
  await requireUser(deskRoles)
  if (!recordId.safeParse(id).success) return { error: 'Invalid invoice.' }
  try {
    if (!await payInvoice(id)) return { error: 'Invoice was not found.' }
  } catch {
    return databaseError('mark invoice paid')
  }
  revalidatePath('/billing')
  revalidatePath('/reports')
  redirect('/billing?saved=paid#invoice-' + id)
}
