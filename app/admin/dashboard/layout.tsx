import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { requireRole } from '@/lib/auth'

const adminMenuItems = [
  { name: 'Overview', href: '/admin/dashboard', iconName: 'LayoutDashboard' as const },
  { name: 'Students', href: '/admin/dashboard/students', iconName: 'GraduationCap' as const },
  { name: 'Lecturers', href: '/admin/dashboard/lecturers', iconName: 'Users' as const },
  { name: 'Announcements', href: '/admin/dashboard/announcements', iconName: 'Megaphone' as const },
  { name: 'Courses & enrolment', href: '/admin/dashboard/course-access', iconName: 'BookOpen' as const },
  { name: 'Academic structure', href: '/admin/dashboard/academic-structure', iconName: 'Landmark' as const },
  { name: 'Audit log', href: '/admin/dashboard/audit-logs', iconName: 'History' as const },
  { name: 'Analytics', href: '/admin/dashboard/analytics', iconName: 'BarChart3' as const },
  { name: 'Password resets', href: '/admin/dashboard/password-resets', iconName: 'KeyRound' as const },
  { name: 'Settings', href: '/admin/dashboard/settings', iconName: 'Settings' as const },
]

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole('admin')
  return <DashboardLayout items={adminMenuItems} role="administrator">{children}</DashboardLayout>
}
