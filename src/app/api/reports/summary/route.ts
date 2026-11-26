import { apiUser, privateJson } from '@/lib/api'
import { reportSummary } from '@/lib/services/reports'

export const dynamic = 'force-dynamic'

export async function GET() {
  const user = await apiUser(['ADMIN'])
  if (user instanceof Response) return user
  try {
    return privateJson(await reportSummary())
  } catch {
    console.error('Could not read report totals.')
    return privateJson({ error: 'Could not load report totals.' }, 503)
  }
}
