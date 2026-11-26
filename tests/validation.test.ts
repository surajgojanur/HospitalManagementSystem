import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bookingKey, dayRange, indiaInput, isoDate, slotDate } from '../src/lib/dates'
import { appointmentFilters } from '../src/lib/appointment-filters'
import { futureSlot, patientInput } from '../src/lib/validators'
import { deskRoles, hasRole, staffRoles } from '../src/lib/roles'

test('only real calendar dates and half-hour times are accepted', () => {
  assert.equal(isoDate('2025-02-29'), null)
  assert.equal(slotDate('2030-02-01T10:15'), null)
  assert.equal(slotDate('2030-02-01T24:00'), null)
  assert.equal(slotDate('2030-02-01T10:00Z'), null)
  assert.equal(futureSlot.safeParse('2000-01-01T10:00').success, false)
  assert.equal(futureSlot.safeParse('2099-01-01T10:30').success, true)
})

test('Indian time converts to UTC consistently, including at midnight', () => {
  const slot = slotDate('2030-02-01T00:30')!
  assert.equal(slot.toISOString(), '2030-01-31T19:00:00.000Z')
  assert.equal(indiaInput(slot), '2030-02-01T00:30')
  assert.equal(bookingKey('doctor-a', slot), 'doctor-a:2030-01-31T19:00:00.000Z')
  const range = dayRange('2030-02-01')
  assert.equal(range.gte.toISOString(), '2030-01-31T18:30:00.000Z')
  assert.equal(range.lt.toISOString(), '2030-02-01T18:30:00.000Z')
})

test('appointment filters reject invalid dates and statuses', () => {
  assert.equal(appointmentFilters.safeParse({ status: 'BOOKED' }).success, false)
  assert.equal(appointmentFilters.safeParse({ date: '2030-04-31' }).success, false)
  assert.equal(appointmentFilters.safeParse({ status: 'COMPLETED', date: '2030-04-30' }).success, true)
})

test('patient input validates contact details and clears empty optional fields', () => {
  const valid = { name: 'Sample Patient', dateOfBirth: '2001-01-01', phone: '0123456789', email: '', address: ' ' }
  assert.equal(patientInput.parse(valid).address, null)
  assert.equal(patientInput.parse(valid).email, null)
  assert.equal(patientInput.safeParse({ ...valid, email: 'no-email' }).success, false)
  assert.equal(patientInput.safeParse({ ...valid, phone: '(--)   ' }).success, false)
})

test('desk policies include administrators and receptionists and exclude doctors', () => {
  assert.equal(hasRole('ADMIN', deskRoles), true)
  assert.equal(hasRole('RECEPTIONIST', deskRoles), true)
  assert.equal(hasRole('DOCTOR', deskRoles), false)
  assert.equal(hasRole('DOCTOR', staffRoles), true)
  assert.equal(hasRole('RECEPTIONIST', ['ADMIN']), false)
})
