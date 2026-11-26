import Link from 'next/link'
import { notFound } from 'next/navigation'
import { issueInvoice } from '@/actions/invoices'
import { PrescriptionForm } from '@/components/forms/PrescriptionForm'
import { updateAppointmentStatus } from '@/actions/appointments'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import { ActionForm } from '@/components/forms/ActionForm'
import { BookingForm } from '@/components/forms/BookingForm'
import { money, showTime } from '@/lib/dates'
import { requireUser } from '@/lib/permissions'
import { findAppointment } from '@/lib/services/appointments'
import { recordId } from '@/lib/validators'

export default async function AppointmentPage({ params, searchParams }: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ saved?: string; reschedule?: string; doctor?: string; date?: string }>
}) {
  const user = await requireUser()
  const { id } = await params
  if (!recordId.safeParse(id).success) notFound()
  const appointment = await findAppointment(user, id)
  if (!appointment) notFound()
  const { saved, reschedule, doctor, date } = await searchParams
  const desk = user.role !== 'DOCTOR'
  const scheduled = appointment.status === 'SCHEDULED'
  const statusAction = updateAppointmentStatus.bind(null, id)
  const messages: Record<string, string> = {
    scheduled: 'Appointment scheduled.', rescheduled: 'Appointment rescheduled.',
    cancelled: 'Appointment cancelled. The slot is available again.', completed: 'Appointment completed.',
  }
  const message = saved && Object.hasOwn(messages, saved) ? messages[saved] : undefined

  return <>
    <PageHeader title="Appointment details"><Link href="/appointments">Back to appointments</Link></PageHeader>
    <section className="panel">
      {message && <p className="success" role="status">{message}</p>}
      <div className="grid">
        <p><strong>Patient</strong><br />{desk
          ? <Link href={'/patients/' + appointment.patientId}>{appointment.patient.name}</Link>
          : appointment.patient.name}<br />Born {appointment.patient.dateOfBirth.toISOString().slice(0, 10)}</p>
        <p><strong>Doctor</strong><br />{appointment.doctor.user.name}</p>
        <p><strong>Start time</strong><br />{showTime(appointment.scheduledAt)}</p>
        <p><strong>Status</strong><br /><StatusBadge status={appointment.status} /></p>
      </div>
      {appointment.reason && <p><strong>Reason</strong><br />{appointment.reason}</p>}
      {scheduled && <div className="actions">
        <ActionForm action={statusAction}><input type="hidden" name="status" value="COMPLETED" /><button>Mark completed</button></ActionForm>
        {desk && <>
          <ActionForm action={statusAction}><input type="hidden" name="status" value="CANCELLED" /><button className="secondary">Cancel appointment</button></ActionForm>
          <Link href={'/appointments/' + id + '?reschedule=1'}>Reschedule</Link>
        </>}
      </div>}
    </section>
    {desk && scheduled && reschedule === '1' && <section className="panel">
      <h2>Reschedule appointment</h2><BookingForm appointment={appointment} doctor={doctor} date={date} />
    </section>}
    {appointment.status === 'COMPLETED' && desk && <section className="panel">
      <h2>Invoice</h2>
      {appointment.invoice
        ? <Link href={'/billing#invoice-' + appointment.invoice.id}>View invoice</Link>
        : <ActionForm action={issueInvoice.bind(null, id)}>
          <p>Consultation fee {money(appointment.consultationFeePaise ?? 0)}</p>
          <button>Create invoice</button>
        </ActionForm>}
    </section>}
    {appointment.status === 'COMPLETED' && user.role !== 'RECEPTIONIST' && <section className="panel">
      <h2>Prescription</h2>
      {user.role === 'DOCTOR'
        ? <PrescriptionForm appointmentId={id} prescription={appointment.prescription} />
        : appointment.prescription ? <>
          <p>{appointment.prescription.diagnosisOrNotes}</p>
          <div className="table-scroll"><table>
            <thead><tr><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Instructions</th></tr></thead>
            <tbody>{appointment.prescription.items.map((item) => <tr key={item.id}>
              <td>{item.medicineName}</td><td>{item.dosage}</td><td>{item.frequency}</td><td>{item.duration}</td><td>{item.instructions ?? '—'}</td>
            </tr>)}</tbody>
          </table></div>
        </> : <p>No prescription has been written for this appointment.</p>}
    </section>}
  </>
}
