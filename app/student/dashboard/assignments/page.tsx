import { CheckSquare } from 'lucide-react'
import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { cookies } from 'next/headers'
import { StudentAssignmentDirectory } from '@/components/StudentAssignmentDirectory'
import { getEnrolledCourseContent, getEnrolledCourseIds } from '@/lib/enrollments'

export const dynamic = 'force-dynamic'

export default async function AssignmentsPage() {
  const session = (await cookies()).get('__session')?.value
  const claims = session ? await adminAuth.verifySessionCookie(session, true) : null
  const uid = claims?.uid || ''
  const assignments = await getEnrolledCourseContent('assignments', await getEnrolledCourseIds(uid), 50)
  const submissions = uid ? await adminDb.collection('submissions').where('studentId', '==', uid).get() : { docs: [] }
  const submitted = Object.fromEntries(submissions.docs.map((doc) => [String(doc.data().assignmentId), doc.data().score as number | undefined]))
  const reminders = assignments.filter((assignment) => { const days = Math.ceil((new Date(String(assignment.deadline || '')).getTime() - Date.now()) / 86400000); return [7, 2, 1].includes(days) && !Object.hasOwn(submitted, assignment.id) })
  return <div className="space-y-8"><section><p className="text-sm font-medium text-slate-500">Student portal</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Assignments</h1><p className="mt-2 text-slate-600">Submit work and check your grades.</p></section>{reminders.length > 0 && <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5"><h2 className="font-semibold text-amber-950">Deadline reminders</h2><ul className="mt-2 space-y-1 text-sm text-amber-800">{reminders.map((assignment) => <li key={assignment.id}>{String(assignment.title || 'Assignment')} is due {new Date(String(assignment.deadline)).toLocaleDateString()}.</li>)}</ul></section>}<section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="mb-5 flex items-center gap-3"><span className="rounded-xl bg-slate-100 p-2.5 text-slate-600"><CheckSquare className="h-5 w-5" /></span><div><h2 className="font-semibold text-slate-950">Coursework</h2><p className="text-sm text-slate-500">{assignments.length} assignment{assignments.length === 1 ? '' : 's'} available.</p></div></div>{assignments.length ? <StudentAssignmentDirectory assignments={assignments} submitted={submitted} /> : <p className="rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">No assignments are available yet.</p>}</section></div>
}
