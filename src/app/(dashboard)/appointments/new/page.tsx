import { PageHeader } from '@/components/PageHeader'
import { BookingForm } from '@/components/forms/BookingForm'
import { requireUser } from '@/lib/permissions'
import { deskRoles } from '@/lib/roles'

export default async function NewAppointment({ searchParams }: { searchParams: Promise<{ doctor?: string; date?: string }> }) {
  await requireUser(deskRoles)
  const { doctor, date } = await searchParams
  return <><PageHeader title="Schedule appointment" description="Appointments are 30 minutes and displayed in India Standard Time." />
    <section className="panel"><BookingForm doctor={doctor} date={date} /></section>
  </>
}
