import type { ZodError } from 'zod'

export type ActionResult = {
  error?: string
  success?: string
  fields?: Record<string, string | undefined>
}

export function validationError(error: ZodError): ActionResult {
  const fields: ActionResult['fields'] = {}
  for (const issue of error.issues) fields[issue.path.join('.')] ??= issue.message
  return { error: 'Check the highlighted fields and try again.', fields }
}

export function databaseError(operation: string): ActionResult {
  console.error('Database operation failed:', operation)
  return { error: 'Could not save the change. Please try again.' }
}
