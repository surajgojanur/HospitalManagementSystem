import { apiUser, privateJson } from '@/lib/api'
import { appointmentFilters } from '@/lib/appointment-filters'
import { db } from '@/lib/db'
import { appointmentDateWhere, appointmentScope } from '@/lib/services/appointments'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const user = await apiUser()
  if (user instanceof Response) return user
  const params = Array.from(new URL(request.url).searchParams.entries())
  const input = Object.fromEntries(params)
  const filters = appointmentFilters.strict().safeParse(input)
  if (!filters.success || params.length !== Object.keys(input).length) {
    return privateJson({ error: 'Use one valid status and date (YYYY-MM-DD) filter.' }, 400)
  }
  try {
    const appointments = await db.appointment.findMany({
      where: { ...appointmentScope(user), status: filters.data.status, ...appointmentDateWhere(filters.data.date) },
      select: { id: true, doctorId: true, scheduledAt: true, status: true },
      orderBy: { scheduledAt: 'asc' },
    })
    return privateJson({ appointments })
  } catch {
    console.error('Could not read the appointment API list.')
    return privateJson({ error: 'Could not load appointments.' }, 503)
  }
}
