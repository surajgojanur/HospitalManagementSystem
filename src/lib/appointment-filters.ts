import { z } from 'zod'
import { isoDate } from './dates'

export const appointmentStatuses = ['SCHEDULED', 'COMPLETED', 'CANCELLED'] as const
export const dateFilter = z.string().refine((value) => isoDate(value) !== null, 'Enter a valid date.')
export const appointmentFilters = z.object({
  status: z.enum(appointmentStatuses).optional(),
  date: dateFilter.optional(),
})
