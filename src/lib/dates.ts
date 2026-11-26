// India uses UTC+05:30 year-round. Convert explicitly so the server's timezone
// and the browser's timezone cannot change what a typed appointment time means.
export const displayZone = 'Asia/Kolkata'
const indiaOffset = 330 * 60_000

export function isoDate(value: string) {
  const date = new Date(value + 'T00:00:00Z')
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= '0001-01-01' && Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value ? date : null
}

export function slotDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):(?:00|30)$/.test(value) || !isoDate(value.slice(0, 10))) return null
  return new Date(value + ':00+05:30')
}

export function indiaInput(date: Date) {
  return new Date(date.getTime() + indiaOffset).toISOString().slice(0, 16)
}

export function dayRange(value: string) {
  const day = slotDate(value + 'T00:00')!
  return { gte: day, lt: new Date(day.getTime() + 86_400_000) }
}

export function bookingKey(doctorId: string, date: Date) {
  return doctorId + ':' + date.toISOString()
}

export function showTime(date: Date) {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: displayZone,
  }).format(date) + ' IST'
}

export function money(paise: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(paise / 100)
}
