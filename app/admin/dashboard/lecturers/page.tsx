import { adminDb } from '@/lib/firebase/admin'
import { requireRole } from '@/lib/auth'
import { LecturerManager } from '@/components/admin/LecturerManager'
import { PersonDirectory, type DirectoryCourse, type DirectoryPerson } from '@/components/admin/PersonDirectory'

export const dynamic = 'force-dynamic'

export default async function LecturerManagementPage() {
  const { uid } = await requireRole('admin')
  const profiles = await adminDb.collection('profiles').where('role', '==', 'lecturer').get()
  const lecturers: DirectoryPerson[] = profiles.docs.map((doc): DirectoryPerson => { const data = doc.data(); return { id: doc.id, fullName: data.fullName || '', email: data.email || '', isActive: data.isActive !== false } }).sort((a, b) => a.fullName.localeCompare(b.fullName))
  const courses: DirectoryCourse[] = (await adminDb.collection('courses').get()).docs.map((doc) => ({ id: doc.id, title: String(doc.data().title || 'Untitled course'), lecturerId: typeof doc.data().lecturerId === 'string' ? doc.data().lecturerId : undefined }))
  return <div className="space-y-8"><section><p className="text-sm font-medium text-slate-500">Administration</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Lecturer management</h1><p className="mt-2 text-slate-600">Register lecturers and manage their access to assigned courses.</p></section><LecturerManager /><PersonDirectory people={lecturers} kind="lecturer" courses={courses} lecturers={lecturers} /></div>
}
