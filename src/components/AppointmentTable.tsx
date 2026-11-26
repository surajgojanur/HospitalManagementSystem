import Link from 'next/link'
import { showTime } from '@/lib/dates'
import type { listAppointments } from '@/lib/services/appointments'
import { StatusBadge } from './StatusBadge'

export function AppointmentTable({ appointments }: { appointments: Awaited<ReturnType<typeof listAppointments>> }) {
  if (!appointments.length) return <p>No appointments match this view.</p>
  return <div className="table-scroll"><table>
    <thead><tr><th>Start time</th><th>Patient</th><th>Doctor</th><th>Status</th></tr></thead>
    <tbody>{appointments.map((appointment) => <tr key={appointment.id}>
      <td><Link href={'/appointments/' + appointment.id}>{showTime(appointment.scheduledAt)}</Link></td>
      <td>{appointment.patient.name}</td><td>{appointment.doctor.user.name}</td>
      <td><StatusBadge status={appointment.status} /></td>
    </tr>)}</tbody>
  </table></div>
}
