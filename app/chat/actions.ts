'use server'

import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { getEnrolledCourseIds } from '@/lib/enrollments'

async function currentUser() {
  const session = (await cookies()).get('__session')?.value
  if (!session) throw new Error('Unauthorized')
  const claims = await adminAuth.verifySessionCookie(session, true)
  const profile = await adminDb.collection('profiles').doc(claims.uid).get()
  const data = profile.data()
  if (!data || data.isActive === false || (data.role !== 'student' && data.role !== 'lecturer')) throw new Error('Unauthorized')
  return { uid: claims.uid, profile: data }
}

export async function sendCourseMessage(courseId: string, text: string, selectedStudentId?: string) {
  try {
    const { uid, profile } = await currentUser()
    const body = text.trim().slice(0, 3000)
    if (!courseId || !body) return { error: 'Write a message before sending.' }
    const settings = await adminDb.collection('settings').doc('portal').get()
    if (settings.data()?.chatEnabled === false) return { error: 'Chat has been disabled by the administrator.' }
    const course = await adminDb.collection('courses').doc(courseId).get()
    if (!course.exists) return { error: 'Course not found.' }
    const lecturerId = String(course.data()?.lecturerId || '')
    let studentId = ''
    if (profile.role === 'student') {
      if (!(await getEnrolledCourseIds(uid)).includes(courseId)) return { error: 'You can only message lecturers for your enrolled courses.' }
      studentId = uid
    } else {
      if (lecturerId !== uid) return { error: 'You can only reply to conversations for your assigned courses.' }
      studentId = String(selectedStudentId || '')
      if (!studentId) return { error: 'Select a student conversation first.' }
    }
    const conversationId = `${courseId}_${studentId}`
    const conversation = adminDb.collection('conversations').doc(conversationId)
    const recipientId = profile.role === 'student' ? lecturerId : studentId
    if (!recipientId) return { error: 'This course has no assigned lecturer.' }
    const now = new Date().toISOString()
    await conversation.set({ courseId, studentId, lecturerId, participantIds: [studentId, lecturerId], updatedAt: now, lastMessage: body.slice(0, 180), lastSenderId: uid }, { merge: true })
    await conversation.collection('messages').add({ senderId: uid, senderName: String(profile.fullName || 'Portal user'), text: body, createdAt: now })
    revalidatePath('/student/dashboard/messages'); revalidatePath('/lecturer/dashboard/messages')
    return { success: true }
  } catch { return { error: 'Unable to send message.' } }
}

export async function markConversationRead(conversationId: string) {
  try { const { uid } = await currentUser(); const conversation = await adminDb.collection('conversations').doc(conversationId).get(); if (!conversation.exists || !Array.isArray(conversation.data()?.participantIds) || !conversation.data()!.participantIds.includes(uid)) return { error: 'Conversation not found.' }; await conversation.ref.set({ [`readAt.${uid}`]: new Date().toISOString() }, { merge: true }); return { success: true } } catch { return { error: 'Unable to update conversation.' } }
}
