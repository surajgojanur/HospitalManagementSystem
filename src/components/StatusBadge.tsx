import type { AppointmentStatus, InvoiceStatus } from '@/generated/prisma/enums'

export function StatusBadge({ status }: { status: AppointmentStatus | InvoiceStatus }) {
  const color = status === 'PAID' || status === 'COMPLETED' ? 'done' : status === 'CANCELLED' ? 'closed' : ''
  return <span className={'badge ' + color}>{status[0] + status.slice(1).toLowerCase()}</span>
}
