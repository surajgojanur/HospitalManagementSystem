import { db } from '../db'

export function searchPatients(query: string) {
  return db.patient.findMany({
    where: query ? { OR: [
      { name: { contains: query, mode: 'insensitive' } },
      { phone: { contains: query } },
    ] } : {},
    orderBy: [{ name: 'asc' }, { id: 'asc' }],
    select: { id: true, name: true, phone: true, email: true },
  })
}
