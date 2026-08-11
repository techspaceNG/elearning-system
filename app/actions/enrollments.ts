'use server'

import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { adminAuth, adminDb } from '@/lib/firebase/admin'

async function requireAdministrator() {
  const sessionCookie = (await cookies()).get('__session')?.value
  if (!sessionCookie) throw new Error('Unauthorized')

  const claims = await adminAuth.verifySessionCookie(sessionCookie, true)
  const profile = await adminDb.collection('profiles').doc(claims.uid).get()
  if (profile.data()?.role !== 'admin') throw new Error('Administrator access is required')
  return claims.uid
}

/**
 * Creates an idempotent enrollment. This is intentionally administrator-only:
 * students cannot grant themselves access to course content.
 */
export async function enrollStudentInCourse(studentId: string, courseId: string) {
  try {
    const administratorId = await requireAdministrator()
    if (!studentId || !courseId || studentId.length > 256 || courseId.length > 256) {
      return { error: 'Please select a valid student and course.' }
    }

    const [student, course] = await Promise.all([
      adminDb.collection('profiles').doc(studentId).get(),
      adminDb.collection('courses').doc(courseId).get(),
    ])
    if (!student.exists || student.data()?.role !== 'student') return { error: 'Student profile not found.' }
    if (!course.exists) return { error: 'Course not found.' }

    await adminDb.collection('enrollments').doc(`${studentId}_${courseId}`).set({
      studentId,
      courseId,
      enrolledAt: new Date().toISOString(),
      enrolledBy: administratorId,
      status: 'active',
    }, { merge: true })

    revalidatePath('/student/dashboard')
    revalidatePath('/student/dashboard/materials')
    revalidatePath('/student/dashboard/assignments')
    return { success: true }
  } catch {
    return { error: 'Unable to enroll the student.' }
  }
}
