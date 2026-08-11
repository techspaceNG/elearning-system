import { adminDb } from '@/lib/firebase/admin'

export type PortalNotificationType = 'enrolment_invite' | 'student_enrolled' | 'assignment_submitted' | 'assignment_graded' | 'assignment_published' | 'material_published'

export async function createPortalNotification(data: { recipientId: string; type: PortalNotificationType; title: string; body: string; courseId?: string; expiresInDays?: number; uniqueKey?: string }) {
  const createdAt = new Date()
  const key = data.uniqueKey || `${data.type}_${createdAt.getTime()}_${Math.random().toString(36).slice(2, 8)}`
  await adminDb.collection('notifications').doc(`${data.recipientId}_${key}`.slice(0, 150)).set({
    recipientId: data.recipientId,
    type: data.type,
    title: data.title.slice(0, 160),
    body: data.body.slice(0, 2000),
    courseId: data.courseId || '',
    createdAt: createdAt.toISOString(),
    expiresAt: new Date(createdAt.getTime() + (data.expiresInDays ?? 30) * 24 * 60 * 60 * 1000).toISOString(),
  }, { merge: true })
}

export async function createPortalNotifications(recipientIds: string[], data: Omit<Parameters<typeof createPortalNotification>[0], 'recipientId'>) {
  await Promise.all([...new Set(recipientIds)].filter(Boolean).map((recipientId) => createPortalNotification({ ...data, recipientId })))
}
