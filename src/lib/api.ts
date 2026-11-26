import type { Role } from '@/generated/prisma/enums'
import { getSession } from './auth'
import { hasRole, staffRoles } from './roles'

export function privateJson(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } })
}

export async function apiUser(allowed: readonly Role[] = staffRoles) {
  const session = await getSession()
  if (!session) return privateJson({ error: 'Sign-in required.' }, 401)
  if (!hasRole(session.user.role, allowed)) return privateJson({ error: 'Access denied.' }, 403)
  return session.user
}
