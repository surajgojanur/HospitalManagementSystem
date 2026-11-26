import { savePatient } from '@/actions/patients'
import { indiaInput } from '@/lib/dates'
import type { Patient } from '@/generated/prisma/client'
import { ActionForm, TextField } from './ActionForm'

export function PatientForm({ patient }: { patient?: Patient }) {
  return <ActionForm action={savePatient.bind(null, patient?.id ?? null)}>
    <div className="grid">
      <TextField label="Full name" name="name" required maxLength={100} defaultValue={patient?.name} />
      <TextField label="Date of birth" name="dateOfBirth" type="date" required min="1900-01-01" max={indiaInput(new Date()).slice(0, 10)} defaultValue={patient?.dateOfBirth.toISOString().slice(0, 10)} />
      <TextField label="Phone" name="phone" type="tel" required minLength={7} maxLength={25} defaultValue={patient?.phone} />
      <TextField label="Email (optional)" name="email" type="email" maxLength={254} defaultValue={patient?.email ?? ''} />
    </div>
    <TextField label="Address (optional)" name="address" multiline maxLength={250} defaultValue={patient?.address ?? ''} />
    <button>{patient ? 'Save changes' : 'Register patient'}</button>
  </ActionForm>
}
