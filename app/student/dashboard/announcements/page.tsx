import { Megaphone } from 'lucide-react'
import { adminAuth } from '@/lib/firebase/admin'
import { cookies } from 'next/headers'
import { getEnrolledCourseContent, getEnrolledCourseIds } from '@/lib/enrollments'

export const dynamic = 'force-dynamic'

export default async function StudentAnnouncementsPage() {
  const session = (await cookies()).get('__session')?.value
  const claims = session ? await adminAuth.verifySessionCookie(session, true) : null
  const courseIds = await getEnrolledCourseIds(claims?.uid || '')
  const announcements = await getEnrolledCourseContent('announcements', courseIds, 30)
  return <div className="space-y-8"><section><p className="text-sm font-medium text-slate-500">Student portal</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Announcements</h1><p className="mt-2 text-slate-600">Updates from the courses you are enrolled in.</p></section><section className="space-y-3">{announcements.map((item: any) => <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex gap-3"><Megaphone className="mt-0.5 h-5 w-5 shrink-0 text-[#0071e3]" /><div><h2 className="font-semibold text-slate-950">{item.title}</h2><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{item.body}</p></div></div></article>)}{!announcements.length && <p className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">No announcements are available for your courses.</p>}</section></div>
}
