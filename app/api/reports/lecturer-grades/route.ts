import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { toCsv } from '@/lib/csv'

export async function GET(request: Request) {
  try {
    const session = (await cookies()).get('__session')?.value
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const claims = await adminAuth.verifySessionCookie(session, true)
    const profile = await adminDb.collection('profiles').doc(claims.uid).get()
    if (profile.data()?.role !== 'lecturer') return NextResponse.json({ error: 'Lecturer access required' }, { status: 403 })
    const params = new URL(request.url).searchParams
    const selectedCourseId = params.get('courseId') || ''
    const selectedAssignmentId = params.get('assignmentId') || ''
    const assignments = await adminDb.collection('assignments').where('lecturerId', '==', claims.uid).get()
    const assignmentMap = new Map(assignments.docs.map((doc) => [doc.id, { title: String(doc.data().title || 'Assignment'), courseId: String(doc.data().courseId || '') }]))
    const allowed = [...assignmentMap.entries()].filter(([id, assignment]) => (!selectedAssignmentId || id === selectedAssignmentId) && (!selectedCourseId || assignment.courseId === selectedCourseId)).map(([id]) => id)
    if (selectedAssignmentId && !assignmentMap.has(selectedAssignmentId)) return NextResponse.json({ error: 'Assignment not found.' }, { status: 404 })
    const snapshots = await Promise.all(allowed.map((assignmentId) => adminDb.collection('submissions').where('assignmentId', '==', assignmentId).get()))
    const submissions = snapshots.flatMap((snapshot) => snapshot.docs)
    const studentDocs = submissions.length ? await adminDb.getAll(...submissions.map((submission) => adminDb.collection('profiles').doc(String(submission.data().studentId || '')))) : []
    const rows = submissions.map((submission, index) => { const assignment = assignmentMap.get(submission.data().assignmentId); const student = studentDocs[index]?.data() || {}; return [student.fullName || submission.data().studentName, student.registrationNumber || '', assignment?.title, submission.data().score ?? '', submission.data().submittedAt, submission.data().gradedAt ?? ''] })
    return new NextResponse(toCsv(['Student', 'Registration number', 'Assignment', 'Score', 'Submitted at', 'Graded at'], rows), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="assignment-grades.csv"' } })
  } catch { return NextResponse.json({ error: 'Unable to export grades' }, { status: 500 }) }
}
