import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { toCsv } from '@/lib/csv'

export async function GET() {
  try {
    const session = (await cookies()).get('__session')?.value
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const claims = await adminAuth.verifySessionCookie(session, true)
    const profile = await adminDb.collection('profiles').doc(claims.uid).get()
    if (profile.data()?.role !== 'lecturer') return NextResponse.json({ error: 'Lecturer access required' }, { status: 403 })
    const assignments = await adminDb.collection('assignments').where('lecturerId', '==', claims.uid).get()
    const assignmentMap = new Map(assignments.docs.map((doc) => [doc.id, { title: String(doc.data().title || 'Assignment'), courseId: String(doc.data().courseId || '') }]))
    const submissions = assignmentMap.size ? await adminDb.collection('submissions').where('assignmentId', 'in', [...assignmentMap.keys()].slice(0, 10)).get() : { docs: [] as any[] }
    const rows = submissions.docs.map((submission) => { const assignment = assignmentMap.get(submission.data().assignmentId); return [assignment?.title, submission.data().studentName, submission.data().studentId, submission.data().score ?? '', submission.data().submittedAt, submission.data().gradedAt ?? ''] })
    return new NextResponse(toCsv(['Assignment', 'Student', 'Student ID', 'Score', 'Submitted at', 'Graded at'], rows), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="assignment-grades.csv"' } })
  } catch { return NextResponse.json({ error: 'Unable to export grades' }, { status: 500 }) }
}
