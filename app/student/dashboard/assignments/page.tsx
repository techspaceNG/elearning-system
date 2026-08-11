import { CheckSquare } from 'lucide-react'
import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { cookies } from 'next/headers'
import { StudentAssignmentCard } from '@/components/StudentAssignmentCard'
import { getEnrolledCourseContent, getEnrolledCourseIds } from '@/lib/enrollments'

export const dynamic = 'force-dynamic'

export default async function AssignmentsPage() {
  const session = (await cookies()).get('__session')?.value
  const claims = session ? await adminAuth.verifySessionCookie(session, true) : null
  const uid = claims?.uid || ''
  const assignments = await getEnrolledCourseContent('assignments', await getEnrolledCourseIds(uid), 50)
  const submissions = uid ? await adminDb.collection('submissions').where('studentId', '==', uid).get() : { docs: [] }
  const submitted = new Map(submissions.docs.map((doc) => [doc.data().assignmentId, { score: doc.data().score }]))
  return <div className="space-y-8"><section><p className="text-sm font-medium text-slate-500">Student portal</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Assignments</h1><p className="mt-2 text-slate-600">Submit work and check your grades.</p></section><section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="mb-5 flex items-center gap-3"><span className="rounded-xl bg-slate-100 p-2.5 text-slate-600"><CheckSquare className="h-5 w-5" /></span><div><h2 className="font-semibold text-slate-950">Coursework</h2><p className="text-sm text-slate-500">{assignments.length} assignment{assignments.length === 1 ? '' : 's'} available.</p></div></div>{assignments.length ? <div className="grid gap-4 md:grid-cols-2">{assignments.map((assignment) => <StudentAssignmentCard key={assignment.id} assignment={assignment} initialIsSubmitted={submitted.has(assignment.id)} initialScore={submitted.get(assignment.id)?.score} />)}</div> : <p className="rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">No assignments are available yet.</p>}</section></div>
}
