'use server'

import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { getEnrolledCourseIds } from '@/lib/enrollments'
import { enforceSessionActivity } from '@/lib/auth'
import { createPortalNotification } from '@/lib/portal-notifications'

async function requireStudent() {
  const sessionCookie = (await cookies()).get('__session')?.value
  if (!sessionCookie) throw new Error('Unauthorized')
  const claims = await adminAuth.verifySessionCookie(sessionCookie, true)
  const profile = await adminDb.collection('profiles').doc(claims.uid).get()
  if (profile.data()?.role !== 'student' || profile.data()?.isActive === false) throw new Error('Student access is required')
  await enforceSessionActivity(claims.uid, profile.data())
  return { uid: claims.uid, profile: profile.data() }
}

function courseMatchesStudent(course: Record<string, unknown>, student: Record<string, unknown> | undefined) {
  return (['school', 'department', 'level'] as const).every((field) => !course[field] || course[field] === student?.[field])
}

export async function requestCourseEnrollment(courseId: string) {
  try {
    const { uid, profile } = await requireStudent()
    const course = await adminDb.collection('courses').doc(courseId).get()
    const courseData = course.data()
    if (!course.exists || !courseData || courseData.isActive === false || (!courseData.isGeneral && !courseMatchesStudent(courseData, profile))) return { error: 'This course is not available for your programme.' }
    await adminDb.collection('enrollments').doc(`${courseId}_${uid}`).set({ studentId: uid, courseId, status: 'accepted', enrolledAt: new Date().toISOString(), enrolledBy: uid }, { merge: true })
    await notifyLecturerOfEnrolment(uid, courseId, courseData)
    revalidatePath('/student/dashboard')
    return { success: true }
  } catch { return { error: 'Unable to enrol in this course.' } }
}

export async function acceptCourseEnrollment(courseId: string) {
  try {
    const { uid } = await requireStudent()
    const enrolment = await adminDb.collection('enrollments').doc(`${courseId}_${uid}`).get()
    if (!enrolment.exists || enrolment.data()?.status !== 'pending') return { error: 'This course invitation is no longer available.' }
    await enrolment.ref.update({ status: 'accepted', acceptedAt: new Date().toISOString() })
    const course = await adminDb.collection('courses').doc(courseId).get()
    if (course.exists) await notifyLecturerOfEnrolment(uid, courseId, course.data())
    revalidatePath('/student/dashboard')
    return { success: true }
  } catch { return { error: 'Unable to accept this course invitation.' } }
}

export async function submitAssignment(data: { assignmentId: string, textAnswer?: string, fileUrl?: string }) {
  try {
    const sessionCookie = (await cookies()).get('__session')?.value
    if (!sessionCookie) return { error: 'Unauthorized' }
    const claims = await adminAuth.verifySessionCookie(sessionCookie, true)
    const profile = await adminDb.collection('profiles').doc(claims.uid).get()
    if (profile.data()?.role !== 'student') return { error: 'Student access is required' }
    await enforceSessionActivity(claims.uid, profile.data())

    const assignment = await adminDb.collection('assignments').doc(data.assignmentId).get()
    if (!assignment.exists) return { error: 'Assignment not found' }
    const courseId = assignment.data()?.courseId
    const enrolledCourseIds = await getEnrolledCourseIds(claims.uid)
    if (typeof courseId !== 'string' || !enrolledCourseIds.includes(courseId)) {
      return { error: 'You must be enrolled in this course to submit this assignment' }
    }
    const deadline = new Date(assignment.data()?.deadline)
    if (Number.isNaN(deadline.getTime()) || deadline.getTime() <= Date.now()) return { error: 'This assignment is no longer accepting submissions' }

    const textAnswer = typeof data.textAnswer === 'string' ? data.textAnswer.trim().slice(0, 10000) : ''
    const fileUrl = typeof data.fileUrl === 'string' && /^https:\/\//.test(data.fileUrl) ? data.fileUrl : ''
    if (!textAnswer && !fileUrl) return { error: 'Please provide a response or upload a file' }

    await adminDb.collection('submissions').doc(`${data.assignmentId}_${claims.uid}`).set({
      assignmentId: data.assignmentId,
      studentId: claims.uid,
      studentName: profile.data()?.fullName || claims.name || 'Student',
      textAnswer: textAnswer || null,
      fileUrl: fileUrl || null,
      submittedAt: new Date().toISOString(),
    }, { merge: true })
    if (typeof assignment.data()?.lecturerId === 'string' && assignment.data()?.lecturerId) await createPortalNotification({ recipientId: assignment.data()!.lecturerId, type: 'assignment_submitted', courseId, title: 'New assignment submission', body: `${String(profile.data()?.fullName || 'A student')} (${String(profile.data()?.registrationNumber || 'no registration number')}) submitted “${String(assignment.data()?.title || 'an assignment')}”.`, uniqueKey: `submission_${data.assignmentId}_${claims.uid}` })

    revalidatePath('/student/dashboard/assignments')
    return { success: true }
  } catch {
    return { error: 'Unable to submit assignment' }
  }
}

async function notifyLecturerOfEnrolment(studentId: string, courseId: string, courseData: Record<string, unknown> | undefined) {
  if (typeof courseData?.lecturerId !== 'string' || !courseData.lecturerId) return
  const student = await adminDb.collection('profiles').doc(studentId).get()
  const profile = student.data()
  await createPortalNotification({ recipientId: courseData.lecturerId, type: 'student_enrolled', courseId, title: 'New student enrolled', body: `${String(profile?.fullName || 'A student')} (${String(profile?.registrationNumber || 'no registration number')}) enrolled in ${String(courseData.title || 'your course')}.`, uniqueKey: `enrolled_${courseId}_${studentId}` })
}
