'use server'

import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

export async function submitAssignment(data: { assignmentId: string, studentName: string, textAnswer?: string, fileUrl?: string }) {
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get('__session')?.value

  if (!sessionCookie) return { error: "Unauthorized" }

  try {
    const claims = await adminAuth.verifySessionCookie(sessionCookie, true)
    
    await adminDb.collection('submissions').add({
      assignmentId: data.assignmentId,
      studentId: claims.uid,
      studentName: data.studentName,
      textAnswer: data.textAnswer || null,
      fileUrl: data.fileUrl || null,
      submittedAt: new Date().toISOString()
    });

    revalidatePath('/student/dashboard/assignments')
    return { success: true }
  } catch (err: any) {
    return { error: err.message }
  }
}
