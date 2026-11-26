import type { Role } from '@/generated/prisma/enums'

export const staffRoles = ['ADMIN', 'RECEPTIONIST', 'DOCTOR'] as const
export const deskRoles = ['ADMIN', 'RECEPTIONIST'] as const

export function hasRole(role: Role, allowed: readonly Role[]) {
  return allowed.includes(role)
}
