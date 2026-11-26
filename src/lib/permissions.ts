import { notFound, redirect } from 'next/navigation'
import type { Role } from '@/generated/prisma/enums'
import { getSession } from './auth'
import { hasRole, staffRoles } from './roles'

export async function requireUser(allowed: readonly Role[] = staffRoles) {
  const session = await getSession()
  if (!session) redirect('/login')
  if (!hasRole(session.user.role, allowed)) notFound()
  return session.user
}
