import { adminAuth } from '@/lib/firebase/admin'
import { cookies } from 'next/headers'
import { getEnrolledCourseContent, getEnrolledCourseIds } from '@/lib/enrollments'
import { StudentMaterialDirectory } from '@/components/StudentMaterialDirectory'

export const dynamic = 'force-dynamic'

export default async function MaterialsPage() {
  const session = (await cookies()).get('__session')?.value
  const claims = session ? await adminAuth.verifySessionCookie(session, true) : null
  const materials = await getEnrolledCourseContent('materials', await getEnrolledCourseIds(claims?.uid || ''), 50)
  return <div className="space-y-8"><section><p className="text-sm font-medium text-slate-500">Student portal</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Materials</h1><p className="mt-2 text-slate-600">Resources shared by your lecturers.</p></section><section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 px-6 py-5"><h2 className="font-semibold text-slate-950">Available resources</h2><p className="mt-1 text-sm text-slate-500">Documents, audio lessons, and video lessons for your courses.</p></div><StudentMaterialDirectory materials={materials} /></section></div>
}
