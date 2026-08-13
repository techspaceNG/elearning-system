import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { createBrandedGradeWorkbook } from '@/lib/branded-grade-workbook'

export async function GET(request: Request) {
  try {
    const session = (await cookies()).get('__session')?.value
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const claims = await adminAuth.verifySessionCookie(session, true)
    const profile = await adminDb.collection('profiles').doc(claims.uid).get()
    if (profile.data()?.role !== 'lecturer' || profile.data()?.isActive === false) return NextResponse.json({ error: 'Lecturer access required' }, { status: 403 })
    const courseId = new URL(request.url).searchParams.get('courseId') || ''
    const course = courseId ? await adminDb.collection('courses').doc(courseId).get() : null
    if (!course?.exists || course.data()?.lecturerId !== claims.uid) return NextResponse.json({ error: 'Course not found.' }, { status: 404 })

    const [assignmentsSnapshot, enrolmentsSnapshot] = await Promise.all([
      adminDb.collection('assignments').where('lecturerId', '==', claims.uid).where('courseId', '==', courseId).get(),
      adminDb.collection('enrollments').where('courseId', '==', courseId).get(),
    ])
    const assignments = assignmentsSnapshot.docs.map((doc) => ({ id: doc.id, totalMarks: Number(doc.data().totalMarks || 100) })).sort((a, b) => a.id.localeCompare(b.id))
    const studentIds = [...new Set(enrolmentsSnapshot.docs.filter((doc) => doc.data().status !== 'pending').map((doc) => String(doc.data().studentId || '')).filter(Boolean))]
    const [studentDocs, submissionSnapshots] = await Promise.all([
      studentIds.length ? adminDb.getAll(...studentIds.map((id) => adminDb.collection('profiles').doc(id))) : [],
      Promise.all(assignments.map((assignment) => adminDb.collection('submissions').where('assignmentId', '==', assignment.id).get())),
    ])
    const studentMap = new Map(studentDocs.filter((doc) => doc.exists).map((doc) => [doc.id, doc.data() || {}]))
    const scoreMap = new Map<string, number>()
    submissionSnapshots.flatMap((snapshot) => snapshot.docs).forEach((submission) => { const data = submission.data(); if (typeof data.studentId === 'string' && typeof data.assignmentId === 'string' && typeof data.score === 'number') scoreMap.set(`${data.studentId}_${data.assignmentId}`, data.score) })
    const rows = studentIds.map((studentId) => { const student = studentMap.get(studentId) || {}; const scores = assignments.map((assignment) => scoreMap.get(`${studentId}_${assignment.id}`)); return [student.fullName || 'Student', student.registrationNumber || '—', ...scores.map((score) => score ?? ''), scores.reduce<number>((sum, score) => sum + (score || 0), 0)] })
    const headers = ['Student name', 'Registration number', ...assignments.map((_, index) => `Assignment ${index + 1}`), 'Total']
    const workbook = await createBrandedGradeWorkbook({ courseTitle: String(course.data()?.title || 'Course'), headers, rows })
    const name = String(course.data()?.title || 'course').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase()
    return new NextResponse(workbook, { headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': `attachment; filename="${name || 'course'}-grade-report.xlsx"` } })
  } catch { return NextResponse.json({ error: 'Unable to export grade report' }, { status: 500 }) }
}
