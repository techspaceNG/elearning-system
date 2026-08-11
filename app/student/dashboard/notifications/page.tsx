import { Bell } from 'lucide-react'
import { cookies } from 'next/headers'
import { adminAuth } from '@/lib/firebase/admin'
import { getEnrolledCourseIds } from '@/lib/enrollments'
import { getStudentNotifications } from '@/lib/notifications'
import { StudentNotifications } from '@/components/StudentNotifications'

export const dynamic = 'force-dynamic'

export default async function NotificationsPage() {
  const session = (await cookies()).get('__session')?.value
  const claims = session ? await adminAuth.verifySessionCookie(session, true) : null
  const courseIds = await getEnrolledCourseIds(claims?.uid || '')
  const notifications = await getStudentNotifications(claims?.uid || '', courseIds, 30)
  const unreadCount = notifications.filter((notification) => !notification.isRead).length

  return <div className="space-y-8"><section><div className="flex items-center gap-3"><span className="rounded-2xl bg-blue-50 p-3 text-[#0071e3]"><Bell className="h-6 w-6" /></span><div><p className="text-sm font-medium text-slate-500">Student portal</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Notifications</h1></div></div><p className="mt-4 text-slate-600">Course announcements from your enrolled courses. {unreadCount ? `${unreadCount} are new.` : 'You are all caught up.'}</p></section><StudentNotifications initialNotifications={notifications} /></div>
}
