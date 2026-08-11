import { adminDb } from '@/lib/firebase/admin'
import { requireRole } from '@/lib/auth'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import { BookOpen, GraduationCap, History, Megaphone, ShieldCheck, Users } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AdminDashboard() {
  await requireRole('admin')
  const profiles = await adminDb.collection('profiles').get()
  const users = profiles.docs.map((doc) => {
    const data = doc.data()
    const role = data.role === 'lecturer' || data.role === 'admin' ? data.role : 'student'
    return { id: doc.id, fullName: data.fullName || '', email: data.email || '', role, createdAt: data.createdAt, isActive: data.isActive !== false }
  }).sort((a, b) => a.fullName.localeCompare(b.fullName) || a.email.localeCompare(b.email))
  const [courses, auditSnapshot, announcementSnapshot] = await Promise.all([
    adminDb.collection('courses').count().get(),
    adminDb.collection('auditLogs').orderBy('createdAt', 'desc').limit(6).get(),
    adminDb.collection('portalAnnouncements').get(),
  ])
  const activity = auditSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() as { action?: string; targetType?: string; targetId?: string; createdAt?: string } }))
  const announcements = announcementSnapshot.docs.map((doc) => ({ id: doc.id, title: String(doc.data().title || 'Untitled announcement'), published: doc.data().published === true }))
  const stats = [
    { label: 'Total users', value: users.length, icon: Users },
    { label: 'Students', value: users.filter((user) => user.role === 'student').length, icon: GraduationCap },
    { label: 'Lecturers', value: users.filter((user) => user.role === 'lecturer').length, icon: ShieldCheck },
    { label: 'Courses', value: courses.data().count, icon: BookOpen },
  ]

  return <div className="space-y-8">
    <section><p className="text-sm font-medium text-slate-500">Administration</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Portal management</h1><p className="mt-2 max-w-2xl text-slate-600">Keep an overview of academic activity and portal communications.</p></section>
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map((stat) => <Card key={stat.label} className="border-slate-200 shadow-none"><CardContent className="flex items-center gap-4 p-5"><div className="rounded-xl bg-slate-100 p-3 text-slate-800"><stat.icon className="h-5 w-5" /></div><div><p className="text-sm text-slate-500">{stat.label}</p><p className="text-2xl font-semibold text-slate-950">{stat.value}</p></div></CardContent></Card>)}</section>
    <section className="grid gap-6 xl:grid-cols-2"><div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-slate-100 px-6 py-5"><div className="flex items-center gap-3"><History className="h-5 w-5 text-slate-700" /><div><h2 className="font-semibold text-slate-950">Activity log</h2><p className="text-sm text-slate-500">Recent administrator actions.</p></div></div><Link href="/admin/dashboard/audit-logs" className="text-sm font-medium text-[#0071e3]">View all</Link></div><div className="divide-y divide-slate-100">{activity.map((item) => <div key={item.id} className="px-6 py-4"><p className="text-sm font-medium text-slate-950">{String(item.action || 'action').replaceAll('_', ' ')}</p><p className="mt-1 text-xs text-slate-500">{item.targetType || 'record'} · {item.targetId || 'Unknown'} · {item.createdAt || 'Unknown time'}</p></div>)}{!activity.length && <p className="p-8 text-center text-sm text-slate-500">No activity has been recorded yet.</p>}</div></div><div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-slate-100 px-6 py-5"><div className="flex items-center gap-3"><Megaphone className="h-5 w-5 text-slate-700" /><div><h2 className="font-semibold text-slate-950">Announcements</h2><p className="text-sm text-slate-500">Landing-page communications.</p></div></div><Link href="/admin/dashboard/announcements" className="text-sm font-medium text-[#0071e3]">Manage</Link></div><div className="divide-y divide-slate-100">{announcements.slice(0, 6).map((item) => <div key={item.id} className="flex items-center justify-between gap-3 px-6 py-4"><p className="text-sm font-medium text-slate-950">{item.title}</p><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${item.published ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{item.published ? 'Published' : 'Draft'}</span></div>)}{!announcements.length && <p className="p-8 text-center text-sm text-slate-500">No announcements have been created yet.</p>}</div></div></section>
  </div>
}
