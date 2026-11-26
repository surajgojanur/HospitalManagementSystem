import { requireUser } from '@/lib/permissions'
import { NotificationListener } from '@/components/NotificationListener'
import { Sidebar } from '@/components/Sidebar'

export const dynamic = 'force-dynamic'

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser()
  return <div className="staff-layout">
    <Sidebar user={user} />
    <main className="staff-main">{children}</main>
    {user.role !== 'DOCTOR' && <NotificationListener />}
  </div>
}
