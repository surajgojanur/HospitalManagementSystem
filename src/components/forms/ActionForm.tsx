'use client'

import { createContext, startTransition, useActionState, useContext, useId } from 'react'
import type { ActionResult } from '@/lib/action-result'

type FormAction = (state: ActionResult, data: FormData) => Promise<ActionResult>
const ResultContext = createContext<ActionResult>({})

export function ActionForm({ action, children }: { action: FormAction; children: React.ReactNode }) {
  const [result, submit, pending] = useActionState(action, {})
  return <form action={submit} onSubmit={(event) => {
    // Keep typed values in the form, including when server validation fails.
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    startTransition(() => submit(data))
  }}>
    <ResultContext.Provider value={pending ? {} : result}>
      <fieldset className="form-content" disabled={pending} aria-busy={pending}>
        {children}
      </fieldset>
    </ResultContext.Provider>
    {!pending && result.error && <p className="error form-result" role="alert">{result.error}</p>}
    {!pending && result.success && <p className="success form-result" role="status">{result.success}</p>}
    {pending && <p role="status" className="form-result">Saving…</p>}
  </form>
}

export function FormField({ label, name, children }: {
  label: string
  name: string
  children: (id: string, errorId: string | undefined) => React.ReactNode
}) {
  const id = useId()
  const error = useContext(ResultContext).fields?.[name]
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    {children(id, error ? id + '-error' : undefined)}
    {error && <small className="error" id={id + '-error'}>{error}</small>}
  </div>
}

export function TextField({ label, name, multiline, ...props }: {
  label: string
  name: string
  multiline?: boolean
  type?: string
  required?: boolean
  maxLength?: number
  minLength?: number
  min?: string
  max?: string
  step?: number
  pattern?: string
  defaultValue?: string
}) {
  return <FormField label={label} name={name}>{(id, errorId) => {
    const attributes = { id, name, 'aria-describedby': errorId, 'aria-invalid': errorId ? true : undefined }
    return multiline
      ? <textarea {...attributes} required={props.required} maxLength={props.maxLength} defaultValue={props.defaultValue} rows={3} />
      : <input {...attributes} {...props} />
  }}</FormField>
}

export function SelectField({ label, name, options, defaultValue }: {
  label: string
  name: string
  options: { value: string; label: string }[]
  defaultValue?: string
}) {
  return <FormField label={label} name={name}>{(id, errorId) =>
    <select required id={id} name={name} defaultValue={defaultValue ?? ''} aria-describedby={errorId} aria-invalid={errorId ? true : undefined}>
      <option value="">Select an option</option>
      {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  }</FormField>
}
