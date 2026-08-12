'use server'

import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { enforceSessionActivity } from '@/lib/auth'
import { createPortalNotification, createPortalNotifications } from '@/lib/portal-notifications'

const cleanText = (value: unknown, maxLength: number) => typeof value === 'string' ? value.trim().slice(0, maxLength) : ''

async function requireLecturer() {
  const sessionCookie = (await cookies()).get('__session')?.value
  if (!sessionCookie) throw new Error('Unauthorized')
  const claims = await adminAuth.verifySessionCookie(sessionCookie, true)
  const profile = await adminDb.collection('profiles').doc(claims.uid).get()
  if (profile.data()?.role !== 'lecturer') throw new Error('Lecturer access is required')
  await enforceSessionActivity(claims.uid, profile.data())
  return claims.uid
}

async function requireOwnedCourse(courseId: string, lecturerId: string) {
  const course = await adminDb.collection('courses').doc(courseId).get()
  if (!course.exists || course.data()?.lecturerId !== lecturerId) throw new Error('Course not found or access denied')
}

async function getAcceptedStudentIds(courseId: string) {
  const enrolments = await adminDb.collection('enrollments').where('courseId', '==', courseId).get()
  return enrolments.docs.filter((doc) => doc.data().status !== 'pending').map((doc) => doc.data().studentId).filter((id): id is string => typeof id === 'string' && id.length > 0)
}

export async function createCourse(data: { title: string, description: string }) {
  void data
  return { error: 'Courses are created and assigned by the administrator.' }
}

export async function createMaterial(data: { title: string, courseId: string, fileUrl: string, mediaType?: string }) {
  try {
    const lecturerId = await requireLecturer()
    const title = cleanText(data.title, 160)
    const mediaType = data.mediaType === 'video' || data.mediaType === 'audio' ? data.mediaType : 'document'
    // Uploaded resources are always linked by HTTPS. Do not accept data URLs or
    // executable URL schemes, which could turn a material link into an XSS vector.
    if (!title || !data.courseId || !/^https:\/\/[\w.-]+/i.test(data.fileUrl) || data.fileUrl.length > 2048) return { error: 'Please provide a valid course, title and file' }
    await requireOwnedCourse(data.courseId, lecturerId)
    await adminDb.collection('materials').add({ title, courseId: data.courseId, fileUrl: data.fileUrl, mediaType, lecturerId, createdAt: new Date().toISOString() })
    await createPortalNotifications(await getAcceptedStudentIds(data.courseId), { type: 'material_published', courseId: data.courseId, title: 'New learning material', body: `${title} has been added to one of your courses.`, uniqueKey: `material_${data.courseId}_${title}_${Date.now()}` })
    revalidatePath('/lecturer/dashboard/materials')
    return { success: true }
  } catch { return { error: 'Unable to publish material' } }
}

export async function createAssignment(data: { title: string, courseId: string, deadline: string, question: string, totalMarks: number }) {
  try {
    const lecturerId = await requireLecturer()
    const title = cleanText(data.title, 160)
    const question = cleanText(data.question, 5000)
    const deadline = new Date(data.deadline)
    const totalMarks = Number(data.totalMarks)
    if (!title || !data.courseId || !question || Number.isNaN(deadline.getTime()) || !Number.isInteger(totalMarks) || totalMarks < 1 || totalMarks > 1000) return { error: 'Provide valid assignment details and a total grade from 1 to 1000.' }
    await requireOwnedCourse(data.courseId, lecturerId)
    const assignment = await adminDb.collection('assignments').add({ title, courseId: data.courseId, deadline: deadline.toISOString(), question, totalMarks, lecturerId, createdAt: new Date().toISOString() })
    await createPortalNotifications(await getAcceptedStudentIds(data.courseId), { type: 'assignment_published', courseId: data.courseId, title: 'New assignment', body: `${title} is now available. It is worth ${totalMarks} marks and is due ${deadline.toLocaleDateString()}.`, uniqueKey: `assignment_${assignment.id}` })
    revalidatePath('/lecturer/dashboard/assignments')
    return { success: true }
  } catch { return { error: 'Unable to create assignment' } }
}

export async function createAnnouncement(data: { courseId: string; title: string; body: string }) {
  try {
    const lecturerId = await requireLecturer()
    const title = cleanText(data.title, 160)
    const body = cleanText(data.body, 5000)
    if (!data.courseId || !title || !body) return { error: 'Please provide a course, title, and announcement.' }
    await requireOwnedCourse(data.courseId, lecturerId)
    await adminDb.collection('announcements').add({ courseId: data.courseId, title, body, lecturerId, createdAt: new Date().toISOString() })
    revalidatePath('/lecturer/dashboard/announcements')
    return { success: true }
  } catch { return { error: 'Unable to publish announcement.' } }
}

export async function updateAssignment(id: string, data: { title: string, deadline: string, question: string, totalMarks: number }) {
  try {
    const lecturerId = await requireLecturer()
    const assignment = await adminDb.collection('assignments').doc(id).get()
    if (!assignment.exists || assignment.data()?.lecturerId !== lecturerId) return { error: 'Assignment not found or access denied' }
    const title = cleanText(data.title, 160), question = cleanText(data.question, 5000), deadline = new Date(data.deadline), totalMarks = Number(data.totalMarks)
    if (!title || !question || Number.isNaN(deadline.getTime()) || !Number.isInteger(totalMarks) || totalMarks < 1 || totalMarks > 1000) return { error: 'Provide valid assignment details and a total grade from 1 to 1000.' }
    await assignment.ref.update({ title, deadline: deadline.toISOString(), question, totalMarks })
    revalidatePath('/lecturer/dashboard/assignments')
    return { success: true }
  } catch { return { error: 'Unable to update assignment' } }
}

export async function extendAssignmentDeadline(id: string, deadlineValue: string) {
  try {
    const lecturerId = await requireLecturer()
    const assignment = await adminDb.collection('assignments').doc(id).get()
    const deadline = new Date(deadlineValue)
    if (!assignment.exists || assignment.data()?.lecturerId !== lecturerId || Number.isNaN(deadline.getTime())) return { error: 'Choose a valid assignment and new deadline.' }
    if (deadline.getTime() <= Date.now()) return { error: 'The new deadline must be in the future.' }
    await assignment.ref.update({ deadline: deadline.toISOString(), updatedAt: new Date().toISOString() })
    await createPortalNotifications(await getAcceptedStudentIds(String(assignment.data()?.courseId || '')), { type: 'assignment_published', courseId: String(assignment.data()?.courseId || ''), title: 'Assignment deadline extended', body: `The deadline for ${String(assignment.data()?.title || 'an assignment')} is now ${deadline.toLocaleDateString()}.`, uniqueKey: `deadline_${id}_${deadline.getTime()}` })
    revalidatePath('/lecturer/dashboard/assignments'); revalidatePath('/student/dashboard/assignments')
    return { success: true }
  } catch { return { error: 'Unable to extend the deadline.' } }
}

export async function updateAnnouncement(id: string, data: { title: string; body: string }) {
  try { const lecturerId = await requireLecturer(); const announcement = await adminDb.collection('announcements').doc(id).get(); const title = cleanText(data.title, 160); const body = cleanText(data.body, 5000); if (!announcement.exists || announcement.data()?.lecturerId !== lecturerId || !title || !body) return { error: 'Enter a valid announcement.' }; await announcement.ref.update({ title, body, updatedAt: new Date().toISOString() }); revalidatePath('/lecturer/dashboard/announcements'); return { success: true } } catch { return { error: 'Unable to update announcement.' } }
}
export async function deleteAnnouncement(id: string) {
  try { const lecturerId = await requireLecturer(); const announcement = await adminDb.collection('announcements').doc(id).get(); if (!announcement.exists || announcement.data()?.lecturerId !== lecturerId) return { error: 'Announcement not found.' }; await announcement.ref.delete(); revalidatePath('/lecturer/dashboard/announcements'); return { success: true } } catch { return { error: 'Unable to delete announcement.' } }
}

export async function deleteAssignment(id: string) {
  try {
    const lecturerId = await requireLecturer()
    const assignment = await adminDb.collection('assignments').doc(id).get()
    if (!assignment.exists || assignment.data()?.lecturerId !== lecturerId) return { error: 'Assignment not found or access denied' }
    await assignment.ref.delete()
    revalidatePath('/lecturer/dashboard/assignments')
    return { success: true }
  } catch { return { error: 'Unable to delete assignment' } }
}

export async function gradeSubmission(submissionId: string, score: number) {
  try {
    const lecturerId = await requireLecturer()
    const submission = await adminDb.collection('submissions').doc(submissionId).get()
    if (!submission.exists) return { error: 'Submission not found' }
    const assignment = await adminDb.collection('assignments').doc(submission.data()?.assignmentId).get()
    if (!assignment.exists || assignment.data()?.lecturerId !== lecturerId) return { error: 'Submission not found or access denied' }
    const totalMarks = Number(assignment.data()?.totalMarks || 100)
    if (!Number.isFinite(score) || score < 0 || score > totalMarks) return { error: `Score must be between 0 and ${totalMarks}` }
    await submission.ref.update({ score, gradedAt: new Date().toISOString() })
    await createPortalNotification({ recipientId: String(submission.data()?.studentId || ''), type: 'assignment_graded', courseId: String(assignment.data()?.courseId || ''), title: 'Assignment graded', body: `Your work for “${String(assignment.data()?.title || 'an assignment')}” has been graded: ${score}/${totalMarks}.`, uniqueKey: `graded_${submissionId}_${score}` })
    revalidatePath('/lecturer/dashboard/grades')
    return { success: true }
  } catch { return { error: 'Unable to save grade' } }
}
