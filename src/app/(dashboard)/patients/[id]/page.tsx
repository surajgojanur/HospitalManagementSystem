import { notFound } from 'next/navigation'
import { PageHeader } from '@/components/PageHeader'
import { PatientForm } from '@/components/forms/PatientForm'
import { requireUser } from '@/lib/permissions'
import { deskRoles } from '@/lib/roles'
import { db } from '@/lib/db'
import { recordId } from '@/lib/validators'

export default async function PatientPage({ params, searchParams }: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ created?: string }>
}) {
  await requireUser(deskRoles)
  const { id } = await params
  if (!recordId.safeParse(id).success) notFound()
  const patient = await db.patient.findUnique({ where: { id } })
  if (!patient) notFound()
  const { created } = await searchParams
  return <><PageHeader title={patient.name} description="Patient details" />
    <section className="panel">
      {created === '1' && <p role="status" className="success">Patient registered successfully.</p>}
      <PatientForm patient={patient} />
    </section>
  </>
}
