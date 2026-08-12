import { UserCircle2 } from 'lucide-react'
import { requireRole } from '@/lib/auth'
import { adminDb } from '@/lib/firebase/admin'

export default async function StudentProfilePage() {
  const { profile } = await requireRole('student')
  const fullName = String(profile?.fullName || 'Student')
  const registrationNumber = String(profile?.registrationNumber || 'Not available')
  const email = String(profile?.email || 'Not available')
  const [schoolDoc, departmentDoc] = await Promise.all([
    profile?.schoolId ? adminDb.collection('schools').doc(String(profile.schoolId)).get() : Promise.resolve(null),
    profile?.departmentId ? adminDb.collection('departments').doc(String(profile.departmentId)).get() : Promise.resolve(null),
  ])
  const school = schoolDoc?.exists ? String(schoolDoc.data()?.name || 'Not available') : 'Not available'
  const department = departmentDoc?.exists ? String(departmentDoc.data()?.name || 'Not available') : 'Not available'

  return <div className="mx-auto max-w-2xl space-y-8"><section><p className="text-sm font-medium text-slate-500">Student portal</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Profile settings</h1><p className="mt-2 text-slate-600">Your registered academic information.</p></section><section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-center gap-4 border-b border-slate-100 pb-5"><span className="rounded-2xl bg-slate-100 p-3 text-slate-600"><UserCircle2 className="h-7 w-7" /></span><div><h2 className="font-semibold text-slate-950">{fullName}</h2><p className="text-sm text-slate-500">{registrationNumber}</p></div></div><dl className="mt-5 divide-y divide-slate-100"><ProfileRow label="Registration number" value={registrationNumber} /><ProfileRow label="Email address" value={email} /><ProfileRow label="School" value={school} /><ProfileRow label="Department" value={department} /><ProfileRow label="Level" value={String(profile?.level || 'Not available')} /></dl></section></div>
}

function ProfileRow({ label, value }: { label: string; value: string }) { return <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between"><dt className="text-sm text-slate-500">{label}</dt><dd className="text-sm font-medium text-slate-900">{value}</dd></div> }
