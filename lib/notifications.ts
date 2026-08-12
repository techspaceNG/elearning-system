import { adminDb } from '@/lib/firebase/admin'
import { getEnrolledCourseContent } from '@/lib/enrollments'

export type StudentNotification = {
  id: string
  source: 'announcement' | 'event'
  type?: string
  courseId: string
  title: string
  body: string
  createdAt?: string
  isRead: boolean
}

/**
 * Student alerts combine course announcements with direct course events.
 */
export async function getStudentNotifications(studentId: string, courseIds: string[], limit = 8): Promise<StudentNotification[]> {
  if (!studentId || !courseIds.length) return []

  const [announcements, eventSnapshot] = await Promise.all([
    getEnrolledCourseContent('announcements', courseIds, Math.max(limit * 3, limit)),
    adminDb.collection('notifications').where('recipientId', '==', studentId).limit(Math.max(limit * 3, 12)).get(),
  ])
  type NotificationRecord = Record<string, unknown> & { id: string; source: 'announcement' | 'event' }
  const events: NotificationRecord[] = eventSnapshot.docs.filter((doc) => { const data = doc.data(); return !data.expiresAt || new Date(String(data.expiresAt)).getTime() > Date.now() }).map((doc) => ({ id: doc.id, ...doc.data(), source: 'event' }))
  const sorted: NotificationRecord[] = [...announcements.map((item) => ({ ...item, source: 'announcement' as const }) as NotificationRecord), ...events]
    .sort((first, second) => new Date(String(second.createdAt || 0)).getTime() - new Date(String(first.createdAt || 0)).getTime())
    .slice(0, limit)

  if (!sorted.length) return []

  const reads = await adminDb.getAll(
    ...sorted.map((notification) => adminDb.collection('notificationReads').doc(`${studentId}_${notification.source}_${notification.id}`)),
  )

  return sorted.map((notification, index) => ({
    id: notification.id,
    source: notification.source,
    type: typeof notification.type === 'string' ? notification.type : undefined,
    courseId: String(notification.courseId || ''),
    title: String(notification.title || 'Course update'),
    body: String(notification.body || ''),
    createdAt: typeof notification.createdAt === 'string' ? notification.createdAt : undefined,
    isRead: reads[index]?.exists ?? false,
  }))
}
