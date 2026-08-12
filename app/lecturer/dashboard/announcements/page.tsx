import { AnnouncementManager } from '@/components/AnnouncementManager'
import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { cookies } from 'next/headers'
import { LecturerAnnouncementList } from '@/components/LecturerAnnouncementList'

export const dynamic = 'force-dynamic'

export default async function LecturerAnnouncementsPage() {
  const session = (await cookies()).get('__session')?.value
  const claims = session ? await adminAuth.verifySessionCookie(session, true) : null
  const courses = claims ? (await adminDb.collection('courses').where('lecturerId', '==', claims.uid).get()).docs.map((doc) => ({ id: doc.id, title: String(doc.data().title || 'Untitled course') })) : []
  const announcements = claims ? (await adminDb.collection('announcements').where('lecturerId', '==', claims.uid).get()).docs.map((doc) => ({ id: doc.id, ...doc.data() })) : []
  return <div className="space-y-8"><section><p className="text-sm font-medium text-slate-500">Teaching</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Course announcements</h1><p className="mt-2 text-slate-600">Keep enrolled students informed about their course.</p></section><AnnouncementManager courses={courses} /><LecturerAnnouncementList initialAnnouncements={announcements.map((item: any) => ({ id: item.id, title: String(item.title || ''), body: String(item.body || '') }))} /></div>
}
