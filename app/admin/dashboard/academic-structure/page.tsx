import { AcademicStructureManager } from '@/components/admin/AcademicStructureManager'
import { requireRole } from '@/lib/auth'
import { adminDb } from '@/lib/firebase/admin'

export const dynamic = 'force-dynamic'

type StructureRecord = { id: string; name: string; isActive: boolean; schoolId?: string; sessionId?: string }

function records(snapshot: FirebaseFirestore.QuerySnapshot): StructureRecord[] {
  return snapshot.docs.map((doc) => {
    const data = doc.data()
    return { id: doc.id, name: typeof data.name === 'string' ? data.name : 'Untitled', isActive: data.isActive !== false, schoolId: data.schoolId, sessionId: data.sessionId }
  }).sort((a, b) => a.name.localeCompare(b.name))
}

export default async function AcademicStructurePage() {
  await requireRole('admin')
  const [schoolsSnapshot, departmentsSnapshot] = await Promise.all([adminDb.collection('schools').get(), adminDb.collection('departments').get()])
  const schools = records(schoolsSnapshot)
  const departments = records(departmentsSnapshot).map((department) => ({ ...department, schoolId: department.schoolId || '' }))
  return <div className="space-y-8"><section><p className="text-sm font-medium text-slate-500">Administration</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Academic structure</h1><p className="mt-2 max-w-2xl text-slate-600">Set up the schools and departments that organize teaching and enrollment.</p></section><AcademicStructureManager schools={schools} departments={departments} /></div>
}
