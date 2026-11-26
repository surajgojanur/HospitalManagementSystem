import { bookAppointment } from '@/actions/appointments'
import { db } from '@/lib/db'
import { indiaInput } from '@/lib/dates'
import { dateFilter } from '@/lib/appointment-filters'
import { availableSlots } from '@/lib/services/appointments'
import { ActionForm, SelectField, TextField } from './ActionForm'

export async function BookingForm({ appointment, doctor, date }: {
  appointment?: { id: string; doctorId: string; patientId: string; reason: string | null; scheduledAt: Date }
  doctor?: string
  date?: string
}) {
  const [patients, doctors] = await Promise.all([
    db.patient.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true, phone: true } }),
    db.doctor.findMany({ orderBy: { user: { name: 'asc' } }, select: { id: true, user: { select: { name: true } } } }),
  ])
  if (!patients.length || !doctors.length) return <p>Add a patient and seed the doctor list before scheduling.</p>
  const selectedDoctor = doctor ?? appointment?.doctorId ?? ''
  const today = indiaInput(new Date()).slice(0, 10)
  const selectedDate = date ?? (appointment && appointment.scheduledAt > new Date()
    ? indiaInput(appointment.scheduledAt).slice(0, 10) : today)
  const validChoice = doctors.some(({ id }) => id === selectedDoctor) &&
    dateFilter.safeParse(selectedDate).success && selectedDate >= today
  const options = validChoice ? await availableSlots(selectedDoctor, selectedDate) : []
  return <>
    <form className="actions" key={selectedDoctor + selectedDate}>
      {appointment && <input type="hidden" name="reschedule" value="1" />}
      <label className="field">Doctor<select name="doctor" defaultValue={selectedDoctor} required>
        <option value="">Select a doctor</option>
        {doctors.map(({ id, user }) => <option key={id} value={id}>{user.name}</option>)}
      </select></label>
      <label className="field">Date (IST)<input type="date" name="date" min={today} defaultValue={selectedDate} required /></label>
      <button className="secondary">Show available times</button>
    </form>
    {(!validChoice || !options.length) && <p className="form-result muted">
      {validChoice ? 'No available times for this date. Choose another date.' : 'Choose a doctor and date to find a 30-minute slot.'}
    </p>}
    {validChoice && options.length > 0 && <div className="booking-fields">
      <ActionForm key={selectedDoctor + selectedDate} action={bookAppointment.bind(null, appointment?.id ?? null)}>
        <input type="hidden" name="doctorId" value={selectedDoctor} />
        {appointment
          ? <input type="hidden" name="patientId" value={appointment.patientId} />
          : <SelectField label="Patient" name="patientId" options={patients.map(({ id, name, phone }) => ({ value: id, label: name + ' (' + phone + ')' }))} />}
        <SelectField label="Start time" name="scheduledAt" options={options} />
        <TextField label="Reason (optional)" name="reason" maxLength={180} defaultValue={appointment?.reason ?? ''} />
        <button>{appointment ? 'Save new time' : 'Schedule appointment'}</button>
      </ActionForm>
    </div>}
  </>
}
