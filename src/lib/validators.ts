import { z } from 'zod'
import { indiaInput, isoDate, slotDate } from './dates'

export const recordId = z.string().regex(/^[a-z0-9-]{1,60}$/, 'Invalid record ID.')
export const requiredText = (max: number) => z.string().trim().min(1, 'This field is required.').max(max)
export const optionalText = (max: number) => z.string().trim().max(max).transform((value) => value || null)

export const patientInput = z.object({
  name: requiredText(100),
  dateOfBirth: z.string()
    .refine((value) => {
      const date = isoDate(value)
      return date && value >= '1900-01-01' && value <= indiaInput(new Date()).slice(0, 10)
    }, 'Enter a valid birth date from 1900 through today.')
    .transform((value) => isoDate(value)!),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{7,25}$/, 'Enter a valid phone number.')
    .refine((value) => value.replace(/\D/g, '').length >= 7, 'Enter at least seven digits.'),
  email: optionalText(254).refine((value) => value === null || z.email().safeParse(value).success, 'Enter a valid email.'),
  address: optionalText(250),
})

export const futureSlot = z.string()
  .refine((value) => slotDate(value) !== null, 'Choose a valid start time on the hour or half hour.')
  .transform((value) => slotDate(value)!)
  .refine((date) => date.getTime() > Date.now(), 'Choose a future time.')
