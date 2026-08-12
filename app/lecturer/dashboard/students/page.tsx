import { GraduationCap, Users } from 'lucide-react'
import { requireRole } from '@/lib/auth'
import { adminDb } from '@/lib/firebase/admin'
import { LecturerStudentDirectory } from '@/components/LecturerStudentDirectory'

export const dynamic = 'force-dynamic'

type StudentRow = { id: string; fullName: string; registrationNumber: string; school: string; department: string; level: string; courses: string[] }

export default async function LecturerStudentsPage() {
  const { uid } = await requireRole('lecturer')
  const coursesSnapshot = await adminDb.collection('courses').where('lecturerId', '==', uid).get()
  const courseTitles = new Map(coursesSnapshot.docs.map((course) => [course.id, String(course.data().title || 'Untitled course')]))
  const enrollmentSnapshots = await Promise.all(coursesSnapshot.docs.map((course) => adminDb.collection('enrollments').where('courseId', '==', course.id).get()))
  const activeEnrolments = enrollmentSnapshots.flatMap((snapshot) => snapshot.docs.filter((enrollment) => enrollment.data().status !== 'pending'))
  const studentIds = [...new Set(activeEnrolments.map((enrollment) => enrollment.data().studentId).filter((studentId): studentId is string => typeof studentId === 'string' && studentId.length > 0))]
  const studentDocs = studentIds.length ? await adminDb.getAll(...studentIds.map((studentId) => adminDb.collection('profiles').doc(studentId))) : []
  const coursesByStudent = new Map<string, string[]>()
  activeEnrolments.forEach((enrollment) => {
    const studentId = enrollment.data().studentId
    const title = courseTitles.get(enrollment.data().courseId)
    if (typeof studentId === 'string' && title) coursesByStudent.set(studentId, [...(coursesByStudent.get(studentId) || []), title])
  })
  const students: StudentRow[] = studentDocs.filter((student) => student.exists && student.data()?.role === 'student' && student.data()?.isActive !== false).map((student) => {
    const data = student.data() || {}
    return { id: student.id, fullName: String(data.fullName || 'Student'), registrationNumber: String(data.registrationNumber || '—'), school: String(data.school || '—'), department: String(data.department || '—'), level: String(data.level || '—'), courses: coursesByStudent.get(student.id) || [] }
  }).sort((a, b) => a.fullName.localeCompare(b.fullName))

  return <div className="space-y-8"><section className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-medium text-slate-500">Teaching</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Enrolled students</h1><p className="mt-2 text-slate-600">Students who have accepted enrolment in your assigned courses.</p></div><div className="inline-flex items-center gap-2 self-start rounded-2xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700"><Users className="h-5 w-5" />{students.length} student{students.length === 1 ? '' : 's'}</div></section><LecturerStudentDirectory students={students} courses={[...courseTitles.values()]} /></div>
}
