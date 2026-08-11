import { BarChart3, BookOpen, CheckSquare, FileText, Megaphone, Users } from 'lucide-react'
import { requireRole } from '@/lib/auth'
import { adminDb } from '@/lib/firebase/admin'

export const dynamic = 'force-dynamic'

export default async function AnalyticsPage() {
  await requireRole('admin')
  const [profiles, courses, enrollments, materials, assignments, submissions, announcements] = await Promise.all([
    adminDb.collection('profiles').count().get(), adminDb.collection('courses').count().get(), adminDb.collection('enrollments').count().get(), adminDb.collection('materials').count().get(), adminDb.collection('assignments').count().get(), adminDb.collection('submissions').count().get(), adminDb.collection('announcements').count().get(),
  ])
  const metrics = [
    { label: 'Users', value: profiles.data().count, icon: Users, detail: 'Registered portal accounts' },
    { label: 'Courses', value: courses.data().count, icon: BookOpen, detail: 'Courses configured by admins' },
    { label: 'Enrolments', value: enrollments.data().count, icon: Users, detail: 'Active course access records' },
    { label: 'Learning materials', value: materials.data().count, icon: FileText, detail: 'Documents, audio, and video items' },
    { label: 'Assignments', value: assignments.data().count, icon: CheckSquare, detail: 'Published coursework items' },
    { label: 'Submissions', value: submissions.data().count, icon: CheckSquare, detail: 'Student work received' },
    { label: 'Announcements', value: announcements.data().count, icon: Megaphone, detail: 'Course communications posted' },
  ]
  return <div className="space-y-8"><section><p className="text-sm font-medium text-slate-500">Administration</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Portal analytics</h1><p className="mt-2 text-slate-600">A live overview of portal activity and academic content.</p></section><section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map((metric) => <article key={metric.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-start justify-between"><div><p className="text-sm text-slate-500">{metric.label}</p><p className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{metric.value}</p></div><span className="rounded-xl bg-slate-100 p-3 text-slate-700"><metric.icon className="h-5 w-5" /></span></div><p className="mt-4 text-xs leading-5 text-slate-400">{metric.detail}</p></article>)}</section><section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex gap-3"><BarChart3 className="h-5 w-5 text-[#0071e3]" /><div><h2 className="font-semibold text-slate-950">How to read this overview</h2><p className="mt-2 text-sm leading-6 text-slate-600">Counts update from live Firestore records. Use the course, enrolment, and audit workspaces to investigate or manage the underlying data.</p></div></div></section></div>
}
