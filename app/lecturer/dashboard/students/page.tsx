import { GraduationCap, Users } from 'lucide-react'
import { requireRole } from '@/lib/auth'
import { adminDb } from '@/lib/firebase/admin'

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

  return <div className="space-y-8"><section className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-medium text-slate-500">Teaching</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Enrolled students</h1><p className="mt-2 text-slate-600">Students who have accepted enrolment in your assigned courses.</p></div><div className="inline-flex items-center gap-2 self-start rounded-2xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700"><Users className="h-5 w-5" />{students.length} student{students.length === 1 ? '' : 's'}</div></section><section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5"><GraduationCap className="h-5 w-5 text-[#0071e3]" /><div><h2 className="font-semibold text-slate-950">Student list</h2><p className="text-sm text-slate-500">Only active, accepted enrolments are shown.</p></div></div>{students.length ? <div className="overflow-x-auto"><table className="min-w-[900px] w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-6 py-3 font-medium">Student</th><th className="px-6 py-3 font-medium">Registration number</th><th className="px-6 py-3 font-medium">School / department</th><th className="px-6 py-3 font-medium">Level</th><th className="px-6 py-3 font-medium">My courses</th></tr></thead><tbody className="divide-y divide-slate-100">{students.map((student) => <tr key={student.id}><td className="px-6 py-4 font-medium text-slate-950">{student.fullName}</td><td className="px-6 py-4 text-slate-600">{student.registrationNumber}</td><td className="px-6 py-4 text-slate-600"><span className="block">{student.school}</span><span className="text-xs text-slate-400">{student.department}</span></td><td className="px-6 py-4 text-slate-600">{student.level}</td><td className="px-6 py-4 text-slate-600">{student.courses.join(', ')}</td></tr>)}</tbody></table></div> : <div className="p-12 text-center"><Users className="mx-auto h-9 w-9 text-slate-300" /><h2 className="mt-4 font-semibold text-slate-950">No enrolled students yet</h2><p className="mt-2 text-sm text-slate-500">Students will appear after they enrol in, or accept an invitation to, one of your courses.</p></div>}</section></div>
}
