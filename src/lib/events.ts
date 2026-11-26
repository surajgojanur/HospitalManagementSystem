type AppointmentEvent = { type: 'appointment-changed'; appointmentId: string }
type Listener = (event: AppointmentEvent) => void

// Route Handlers and Server Actions can be bundled separately. They share
// this set in the same Node.js process, including during local hot reloads.
const processState = globalThis as typeof globalThis & { hospitalAppointmentListeners?: Set<Listener> }
const listeners = processState.hospitalAppointmentListeners ??= new Set()

export function subscribeToAppointments(listener: Listener) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function publishAppointmentChange(appointmentId: string) {
  for (const listener of listeners) listener({ type: 'appointment-changed', appointmentId })
}
