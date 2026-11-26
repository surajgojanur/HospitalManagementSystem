'use client'

import { useState } from 'react'
import { writePrescription } from '@/actions/prescriptions'
import { ActionForm, TextField } from './ActionForm'

type PrescriptionFields = {
  diagnosisOrNotes: string
  items: { medicineName: string; dosage: string; frequency: string; duration: string; instructions: string | null }[]
}

const medicineFields = [
  { name: 'medicineName', label: 'Medicine name', max: 100 },
  { name: 'dosage', label: 'Dosage', max: 70 },
  { name: 'frequency', label: 'Frequency', max: 70 },
  { name: 'duration', label: 'Duration', max: 70 },
  { name: 'instructions', label: 'Instructions (optional)', max: 180 },
] as const

export function PrescriptionForm({ appointmentId, prescription }: {
  appointmentId: string
  prescription: PrescriptionFields | null
}) {
  const [count, setCount] = useState(prescription?.items.length || 1)
  return <ActionForm action={writePrescription.bind(null, appointmentId)}>
    <TextField label="Diagnosis or notes" name="diagnosisOrNotes" multiline required maxLength={600} defaultValue={prescription?.diagnosisOrNotes} />
    <input type="hidden" name="itemCount" value={count} />
    {Array.from({ length: count }, (_, index) => <fieldset key={index}>
      <legend>Medicine {index + 1}</legend>
      <div className="grid">
        {medicineFields.map(({ name, label, max }) => <TextField key={name} label={label} name={'items.' + index + '.' + name}
          maxLength={max} required={name !== 'instructions'} defaultValue={prescription?.items[index]?.[name] ?? ''} />)}
      </div>
    </fieldset>)}
    <div className="actions">
      {count < 5 && <button type="button" className="secondary" onClick={() => setCount(count + 1)}>Add medicine</button>}
      {count > 1 && <button type="button" className="secondary" onClick={() => setCount(count - 1)}>Remove last medicine</button>}
      <button>Save prescription</button>
    </div>
  </ActionForm>
}
