import { AnnouncementManager } from '@/components/AnnouncementManager'
import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { cookies } from 'next/headers'

export const dynamic = 'force-dynamic'

export default async function LecturerAnnouncementsPage() {
  const session = (await cookies()).get('__session')?.value
  const claims = session ? await adminAuth.verifySessionCookie(session, true) : null
  const courses = claims ? (await adminDb.collection('courses').where('lecturerId', '==', claims.uid).get()).docs.map((doc) => ({ id: doc.id, title: String(doc.data().title || 'Untitled course') })) : []
  const announcements = claims ? (await adminDb.collection('announcements').where('lecturerId', '==', claims.uid).get()).docs.map((doc) => ({ id: doc.id, ...doc.data() })) : []
  return <div className="space-y-8"><section><p className="text-sm font-medium text-slate-500">Teaching</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Course announcements</h1><p className="mt-2 text-slate-600">Keep enrolled students informed about their course.</p></section><AnnouncementManager courses={courses} /><section className="space-y-3">{announcements.map((item: any) => <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-semibold text-slate-950">{item.title}</h2><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{item.body}</p></article>)}{!announcements.length && <p className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">No announcements posted yet.</p>}</section></div>
}
