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
    const selectedCourseId = new URL(request.url).searchParams.get('courseId') || ''
    const courses = await adminDb.collection('courses').where('lecturerId', '==', claims.uid).get()
    const courseMap = new Map(courses.docs.map((doc) => [doc.id, String(doc.data().title || 'Untitled course')]))
    if (selectedCourseId && !courseMap.has(selectedCourseId)) return NextResponse.json({ error: 'Course not found.' }, { status: 404 })
    const enrollmentSnapshots = await Promise.all((selectedCourseId ? [selectedCourseId] : [...courseMap.keys()]).map((courseId) => adminDb.collection('enrollments').where('courseId', '==', courseId).get()))
    const enrollments = { docs: enrollmentSnapshots.flatMap((snapshot) => snapshot.docs.filter((doc) => doc.data().status !== 'pending')) }
    const profileDocs = enrollments.docs.length ? await adminDb.getAll(...enrollments.docs.map((doc) => adminDb.collection('profiles').doc(doc.data().studentId))) : []
    const rows = enrollments.docs.map((enrollment, index) => { const student = profileDocs[index]?.data() || {}; return [courseMap.get(enrollment.data().courseId), student.registrationNumber, student.fullName, student.school, student.department, student.level, enrollment.data().enrolledAt] })
    return new NextResponse(toCsv(['Course', 'Registration number', 'Student', 'School', 'Department', 'Level', 'Enrolled at'], rows), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="course-enrolments.csv"' } })
  } catch { return NextResponse.json({ error: 'Unable to export enrolments' }, { status: 500 }) }
}
