import Link from 'next/link'
import { BookOpen, Calendar, CheckSquare, Clock } from 'lucide-react'
import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { getEnrolledCourseContent, getEnrolledCourses } from '@/lib/enrollments'
import { StudentCourseEnrollment } from '@/components/StudentCourseEnrollment'

export const dynamic = 'force-dynamic'

export default async function StudentDashboard() {
  const session = (await cookies()).get('__session')?.value
  if (!session) redirect('/login')
  let uid = ''
  let profileData: Record<string, unknown> | undefined
  try {
    const claims = await adminAuth.verifySessionCookie(session, true)
    uid = claims.uid
    profileData = (await adminDb.collection('profiles').doc(uid).get()).data()
  } catch { redirect('/login') }

  const enrolledCourses = await getEnrolledCourses(uid)
  const [enrolments, courseSnapshot] = await Promise.all([
    adminDb.collection('enrollments').where('studentId', '==', uid).get(),
    adminDb.collection('courses').get(),
  ])
  const pendingIds = new Set(enrolments.docs.filter((doc) => doc.data().status === 'pending').map((doc) => doc.data().courseId).filter((id): id is string => typeof id === 'string'))
  const enrolledIds = new Set(enrolledCourses.map((course) => course.id))
  const matchesProgramme = (course: Record<string, unknown>) => (['school', 'department', 'level'] as const).every((field) => !course[field] || course[field] === profileData?.[field])
  const invitations = courseSnapshot.docs.filter((doc) => pendingIds.has(doc.id)).map((doc) => ({ id: doc.id, title: String(doc.data().title || 'Untitled course'), description: String(doc.data().description || '') }))
  const availableCourses = courseSnapshot.docs.filter((doc) => doc.data().isActive !== false && !pendingIds.has(doc.id) && !enrolledIds.has(doc.id) && (doc.data().isGeneral === true || matchesProgramme(doc.data()))).map((doc) => ({ id: doc.id, title: String(doc.data().title || 'Untitled course'), description: String(doc.data().description || '') }))
  const assignments = await getEnrolledCourseContent('assignments', enrolledCourses.map((course) => course.id), 50)
  const upcoming = assignments.filter((assignment) => { const deadline = new Date(String(assignment.deadline || '')); return !Number.isNaN(deadline.getTime()) && deadline >= new Date() })
  const nextDeadline = upcoming.map((assignment) => new Date(String(assignment.deadline))).sort((a, b) => a.getTime() - b.getTime())[0]
  const studentName = String(profileData?.fullName || 'Student')
  const registrationNumber = String(profileData?.registrationNumber || '')

  return <div className="space-y-8"><section><p className="text-sm font-medium text-slate-500">Student portal</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Welcome back, {studentName}</h1><p className="mt-2 text-slate-600">{registrationNumber ? `Registration number: ${registrationNumber}` : 'Your courses, tasks, and academic updates in one place.'}</p></section><StudentCourseEnrollment invitations={invitations} availableCourses={availableCourses} /><section className="grid gap-4 md:grid-cols-3"><Stat icon={<BookOpen className="h-5 w-5" />} label="Enrolled courses" value={enrolledCourses.length} /><Stat icon={<CheckSquare className="h-5 w-5" />} label="Open assignments" value={upcoming.length} href="/student/dashboard/assignments" /><Stat icon={<Calendar className="h-5 w-5" />} label="Next deadline" value={nextDeadline ? nextDeadline.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'None'} /></section><section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5"><Clock className="h-5 w-5 text-[#0071e3]" /><div><h2 className="font-semibold text-slate-950">My courses</h2><p className="text-sm text-slate-500">Courses you have enrolled in.</p></div></div>{enrolledCourses.length ? <div className="divide-y divide-slate-100">{enrolledCourses.map((course) => <article key={course.id} className="px-6 py-5"><h3 className="font-medium text-slate-950">{String(course.title || 'Untitled course')}</h3><p className="mt-1 text-sm leading-6 text-slate-500">{String(course.description || 'No description available for this course.')}</p></article>)}</div> : <p className="p-10 text-center text-sm text-slate-500">You have not enrolled in a course yet. Select a course above to begin.</p>}</section></div>
}

function Stat({ icon, label, value, href }: { icon: React.ReactNode; label: string; value: string | number; href?: string }) {
  const content = <div className="flex items-center gap-3"><span className="rounded-xl bg-slate-100 p-2.5 text-slate-600">{icon}</span><div><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">{value}</p></div></div>
  const className = "block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
  return href ? <Link href={href} aria-label={`View ${label.toLowerCase()}`} className={`${className} transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-[#0071e3]/10`}>{content}</Link> : <article className={className}>{content}</article>
}
