import { PageHeader } from '@/components/PageHeader'
import { PatientForm } from '@/components/forms/PatientForm'
import { requireUser } from '@/lib/permissions'
import { deskRoles } from '@/lib/roles'

export default async function NewPatientPage() {
  await requireUser(deskRoles)
  return <><PageHeader title="Register patient" /><section className="panel"><PatientForm /></section></>
}
