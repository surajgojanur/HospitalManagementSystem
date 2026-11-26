import Link from 'next/link'
import type { Session } from 'next-auth'
import { deskRoles, hasRole } from '@/lib/roles'
import { SignOut } from './SignOut'
import styles from './Sidebar.module.css'

export function Sidebar({ user }: { user: Session['user'] }) {
  const desk = hasRole(user.role, deskRoles)
  return <aside className={styles.sidebar}>
    <Link href="/dashboard" className={styles.brand}>Hospital Management</Link>
    <p>{user.name}<br /><small>{user.role.toLowerCase()}</small></p>
    <nav aria-label="Staff navigation">
      <Link href="/dashboard">Dashboard</Link>
      {desk && <Link href="/patients">Patients</Link>}
      <Link href="/doctors">Doctors</Link>
      <Link href="/appointments">Appointments</Link>
      {desk && <Link href="/billing">Billing</Link>}
      {user.role === 'ADMIN' && <Link href="/reports">Reports</Link>}
    </nav>
    <SignOut />
  </aside>
}
