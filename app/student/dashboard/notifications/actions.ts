'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { getEnrolledCourseIds } from '@/lib/enrollments'

export async function markNotificationRead(notificationId: string, source: 'announcement' | 'event' = 'announcement') {
  try {
    if (!notificationId || notificationId.length > 200) return { error: 'Invalid notification.' }
    const session = (await cookies()).get('__session')?.value
    if (!session) return { error: 'Please sign in again.' }
    const claims = await adminAuth.verifySessionCookie(session, true)
    const profile = await adminDb.collection('profiles').doc(claims.uid).get()
    if (profile.data()?.role !== 'student' || profile.data()?.isActive === false) return { error: 'Student access is required.' }

    let courseId = ''
    if (source === 'announcement') {
      const announcement = await adminDb.collection('announcements').doc(notificationId).get()
      courseId = String(announcement.data()?.courseId || '')
      const enrolledCourseIds = await getEnrolledCourseIds(claims.uid)
      if (!announcement.exists || !courseId || !enrolledCourseIds.includes(courseId)) return { error: 'Notification not found.' }
    } else {
      const notification = await adminDb.collection('notifications').doc(notificationId).get()
      if (!notification.exists || notification.data()?.recipientId !== claims.uid) return { error: 'Notification not found.' }
      courseId = String(notification.data()?.courseId || '')
    }

    await adminDb.collection('notificationReads').doc(`${claims.uid}_${source}_${notificationId}`).set({
      studentId: claims.uid,
      notificationId,
      source,
      courseId,
      readAt: new Date().toISOString(),
    }, { merge: true })
    revalidatePath('/student/dashboard')
    revalidatePath('/student/dashboard/notifications')
    return { success: true }
  } catch {
    return { error: 'Unable to update notification.' }
  }
}
