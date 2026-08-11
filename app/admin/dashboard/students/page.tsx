import { adminDb } from '@/lib/firebase/admin'
import { requireRole } from '@/lib/auth'
import { StudentDirectory } from '@/components/admin/StudentDirectory'

export const dynamic = 'force-dynamic'

export default async function StudentManagementPage() {
  await requireRole('admin')
  const profiles = await adminDb.collection('profiles').where('role', '==', 'student').get()
  const students = profiles.docs.map((doc) => { const data = doc.data(); return { id: doc.id, fullName: String(data.fullName || ''), registrationNumber: String(data.registrationNumber || ''), school: String(data.school || ''), schoolId: String(data.schoolId || ''), department: String(data.department || ''), departmentId: String(data.departmentId || ''), isActive: data.isActive !== false } }).sort((a, b) => a.fullName.localeCompare(b.fullName))
  const [schoolSnapshot, departmentSnapshot] = await Promise.all([adminDb.collection('schools').where('isActive', '!=', false).get(), adminDb.collection('departments').where('isActive', '!=', false).get()])
  const schools = schoolSnapshot.docs.map((doc) => ({ id: doc.id, name: String(doc.data().name || '') })).filter((school) => school.name)
  const departments = departmentSnapshot.docs.map((doc) => ({ id: doc.id, name: String(doc.data().name || ''), schoolId: String(doc.data().schoolId || '') })).filter((department) => department.name && department.schoolId)
  return <div className="space-y-8"><section><p className="text-sm font-medium text-slate-500">Administration</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Student management</h1><p className="mt-2 text-slate-600">Edit student records and manage account status.</p></section><StudentDirectory students={students} schools={schools} departments={departments} /></div>
}
