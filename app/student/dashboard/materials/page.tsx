import { AudioLines, Download, ExternalLink, FileText, Video } from 'lucide-react'
import { adminAuth } from '@/lib/firebase/admin'
import { cookies } from 'next/headers'
import { getEnrolledCourseContent, getEnrolledCourseIds } from '@/lib/enrollments'

export const dynamic = 'force-dynamic'

function materialType(material: Record<string, unknown>) { return material.mediaType === 'video' || material.mediaType === 'audio' ? material.mediaType : 'document' }
function safeUrl(value: unknown) { try { const url = new URL(String(value)); return url.protocol === 'https:' ? url.toString() : null } catch { return null } }

export default async function MaterialsPage() {
  const session = (await cookies()).get('__session')?.value
  const claims = session ? await adminAuth.verifySessionCookie(session, true) : null
  const materials = await getEnrolledCourseContent('materials', await getEnrolledCourseIds(claims?.uid || ''), 50)
  return <div className="space-y-8"><section><p className="text-sm font-medium text-slate-500">Student portal</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Materials</h1><p className="mt-2 text-slate-600">Resources shared by your lecturers.</p></section><section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 px-6 py-5"><h2 className="font-semibold text-slate-950">Available resources</h2><p className="mt-1 text-sm text-slate-500">Documents, audio lessons, and video lessons for your courses.</p></div>{materials.length ? <div className="divide-y divide-slate-100">{materials.map((material) => <MaterialRow key={material.id} material={material} />)}</div> : <div className="p-10 text-center"><FileText className="mx-auto h-9 w-9 text-slate-300" /><p className="mt-3 text-sm text-slate-500">No materials are available yet.</p></div>}</section></div>
}

function MaterialRow({ material }: { material: Record<string, unknown> & { id: string } }) {
  const type = materialType(material); const url = safeUrl(material.fileUrl); const Icon = type === 'video' ? Video : type === 'audio' ? AudioLines : FileText
  return <article className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex min-w-0 items-start gap-3"><span className="rounded-xl bg-slate-100 p-2.5 text-slate-600"><Icon className="h-5 w-5" /></span><div className="min-w-0"><h3 className="truncate font-medium text-slate-950">{String(material.title || 'Untitled material')}</h3><p className="mt-1 text-sm text-slate-500">{type === 'document' ? 'Document' : `${type[0].toUpperCase()}${type.slice(1)} lesson`}</p></div></div>{url ? <a href={url} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">{type === 'document' ? <Download className="h-4 w-4" /> : <ExternalLink className="h-4 w-4" />}Open</a> : <span className="text-sm text-amber-700">Unavailable</span>}</article>
}
