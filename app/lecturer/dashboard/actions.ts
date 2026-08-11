'use server'

import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

export async function createCourse(data: { title: string, description: string }) {
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get('__session')?.value

  if (!sessionCookie) return { error: "Unauthorized" }

  try {
    const claims = await adminAuth.verifySessionCookie(sessionCookie, true)
    
    await adminDb.collection('courses').add({
      title: data.title,
      description: data.description,
      lecturerId: claims.uid,
      createdAt: new Date().toISOString()
    });

    revalidatePath('/lecturer/dashboard')
    return { success: true }
  } catch (err: any) {
    return { error: err.message }
  }
}

export async function createMaterial(data: { title: string, courseId: string, fileUrl: string }) {
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get('__session')?.value

  if (!sessionCookie) return { error: "Unauthorized" }

  try {
    const claims = await adminAuth.verifySessionCookie(sessionCookie, true)
    
    await adminDb.collection('materials').add({
      title: data.title,
      courseId: data.courseId,
      fileUrl: data.fileUrl,
      lecturerId: claims.uid,
      createdAt: new Date().toISOString()
    });

    revalidatePath('/lecturer/dashboard/materials')
    return { success: true }
  } catch (err: any) {
    return { error: err.message }
  }
}

export async function createAssignment(data: { title: string, courseId: string, deadline: string, question: string }) {
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get('__session')?.value

  if (!sessionCookie) return { error: "Unauthorized" }

  try {
    const claims = await adminAuth.verifySessionCookie(sessionCookie, true)
    
    await adminDb.collection('assignments').add({
      title: data.title,
      courseId: data.courseId,
      deadline: data.deadline,
      question: data.question,
      lecturerId: claims.uid,
      createdAt: new Date().toISOString()
    });

    revalidatePath('/lecturer/dashboard/assignments')
    return { success: true }
  } catch (err: any) {
    return { error: err.message }
  }
}

export async function updateAssignment(id: string, data: { title: string, deadline: string, question: string }) {
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get('__session')?.value
  if (!sessionCookie) return { error: "Unauthorized" }

  try {
    await adminAuth.verifySessionCookie(sessionCookie, true)
    
    await adminDb.collection('assignments').doc(id).update({
      title: data.title,
      deadline: data.deadline,
      question: data.question,
    });

    revalidatePath('/lecturer/dashboard/assignments')
    return { success: true }
  } catch (err: any) {
    return { error: err.message }
  }
}

export async function deleteAssignment(id: string) {
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get('__session')?.value
  if (!sessionCookie) return { error: "Unauthorized" }

  try {
    await adminAuth.verifySessionCookie(sessionCookie, true)
    await adminDb.collection('assignments').doc(id).delete();
    revalidatePath('/lecturer/dashboard/assignments')
    return { success: true }
  } catch (err: any) {
    return { error: err.message }
  }
}

export async function gradeSubmission(submissionId: string, score: number) {
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get('__session')?.value
  if (!sessionCookie) return { error: "Unauthorized" }

  try {
    await adminAuth.verifySessionCookie(sessionCookie, true)
    
    await adminDb.collection('submissions').doc(submissionId).update({
      score: score,
      gradedAt: new Date().toISOString()
    });

    revalidatePath('/lecturer/dashboard/grades')
    return { success: true }
  } catch (err: any) {
    return { error: err.message }
  }
}

