import { FileDown } from 'lucide-react'
import { requireRole } from '@/lib/auth'
import { adminDb } from '@/lib/firebase/admin'

export const dynamic = 'force-dynamic'

export default async function LecturerReportsPage() {
  const { uid } = await requireRole('lecturer')
  const courses = (await adminDb.collection('courses').where('lecturerId', '==', uid).get()).docs.map((doc) => ({ id: doc.id, title: String(doc.data().title || 'Untitled course') }))
  return <div className="space-y-8"><section><p className="text-sm font-medium text-slate-500">Teaching</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Reports and exports</h1><p className="mt-2 text-slate-600">Choose a course to export its enrolment or its complete grade report.</p></section><div className="grid gap-6 md:grid-cols-2"><form action="/api/reports/lecturer-enrolments" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><FileDown className="h-6 w-6 text-[#0071e3]" /><h2 className="mt-5 font-semibold text-slate-950">Enrolled students</h2><p className="mt-2 text-sm leading-6 text-slate-500">Export students for one selected course.</p><CourseSelect courses={courses} /><button disabled={!courses.length} className="mt-5 rounded-full bg-slate-950 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50">Download CSV</button></form><form action="/api/reports/lecturer-grades" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><FileDown className="h-6 w-6 text-[#0071e3]" /><h2 className="mt-5 font-semibold text-slate-950">Course grade report</h2><p className="mt-2 text-sm leading-6 text-slate-500">Export every assignment and grade for one course. Columns are labelled Assignment 1, Assignment 2, and so on.</p><CourseSelect courses={courses} /><button disabled={!courses.length} className="mt-5 rounded-full bg-slate-950 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50">Download CSV</button></form></div></div>
}

function CourseSelect({ courses }: { courses: { id: string; title: string }[] }) { return <label className="mt-5 block text-sm font-medium text-slate-700">Course<select name="courseId" required className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal">{courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}</select></label> }
