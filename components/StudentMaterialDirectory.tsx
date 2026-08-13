'use client'

import { useMemo, useState } from 'react'
import { AudioLines, Download, ExternalLink, FileText, Search, Video } from 'lucide-react'

type Material = Record<string, unknown> & { id: string }
type MaterialType = 'all' | 'document' | 'audio' | 'video'

function materialType(material: Material): Exclude<MaterialType, 'all'> {
  return material.mediaType === 'video' || material.mediaType === 'audio' ? material.mediaType : 'document'
}

function safeUrl(value: unknown) {
  try {
    const url = new URL(String(value))
    return url.protocol === 'https:' ? url.toString() : null
  } catch {
    return null
  }
}

function createdAt(value: unknown) {
  const timestamp = new Date(String(value || '')).getTime()
  return Number.isNaN(timestamp) ? 0 : timestamp
}

type Course = { id: string; title: string; code: string }

export function StudentMaterialDirectory({ materials, courses = [] }: { materials: Material[]; courses?: Course[] }) {
  const [query, setQuery] = useState('')
  const [type, setType] = useState<MaterialType>('all')
  const [courseId, setCourseId] = useState('all')
  const [sort, setSort] = useState<'newest' | 'oldest' | 'title'>('newest')

  const visibleMaterials = useMemo(() => {
    const term = query.trim().toLowerCase()
    return materials
      .filter((material) => (type === 'all' || materialType(material) === type) && (courseId === 'all' || material.courseId === courseId) && (!term || `${String(material.title || '')} ${String(material.courseTitle || '')} ${String(material.courseCode || '')}`.toLowerCase().includes(term)))
      .sort((first, second) => {
        if (sort === 'title') return String(first.title || '').localeCompare(String(second.title || ''))
        return sort === 'newest' ? createdAt(second.createdAt) - createdAt(first.createdAt) : createdAt(first.createdAt) - createdAt(second.createdAt)
      })
  }, [courseId, materials, query, sort, type])

  return <div>
    <div className="grid gap-3 border-b border-slate-100 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:px-6">
      <label className="relative block"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><span className="sr-only">Search materials</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search materials" className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10" /></label>
      <label className="sr-only">Filter by material type<select value={type} onChange={(event) => setType(event.target.value as MaterialType)}><option value="all">All types</option></select></label>
      <select aria-label="Filter by material type" value={type} onChange={(event) => setType(event.target.value as MaterialType)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#0071e3]"><option value="all">All types</option><option value="document">Documents</option><option value="audio">Audio lessons</option><option value="video">Video lessons</option></select>
      <select aria-label="Filter by course" value={courseId} onChange={(event) => setCourseId(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#0071e3]"><option value="all">All courses</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.code ? `${course.code} — ${course.title}` : course.title}</option>)}</select>
      <select aria-label="Sort materials" value={sort} onChange={(event) => setSort(event.target.value as typeof sort)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#0071e3]"><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="title">Title A–Z</option></select>
    </div>
    {visibleMaterials.length ? <div className="divide-y divide-slate-100">{visibleMaterials.map((material) => <MaterialRow key={material.id} material={material} />)}</div> : <div className="p-10 text-center"><FileText className="mx-auto h-9 w-9 text-slate-300" /><p className="mt-3 text-sm text-slate-500">{materials.length ? 'No materials match your filters.' : 'No materials are available yet.'}</p></div>}
  </div>
}

function MaterialRow({ material }: { material: Material }) {
  const type = materialType(material); const url = safeUrl(material.fileUrl); const Icon = type === 'video' ? Video : type === 'audio' ? AudioLines : FileText
  return <article className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"><div className="flex min-w-0 items-start gap-3"><span className="rounded-xl bg-slate-100 p-2.5 text-slate-600"><Icon className="h-5 w-5" /></span><div className="min-w-0"><h3 className="truncate font-medium text-slate-950">{String(material.title || 'Untitled material')}</h3><p className="mt-1 text-sm text-slate-500">{type === 'document' ? 'Document' : `${type[0].toUpperCase()}${type.slice(1)} lesson`}</p><p className="mt-2 inline-flex max-w-full rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">{String(material.courseCode || '') ? `${String(material.courseCode)} · ` : ''}{String(material.courseTitle || 'Course material')}</p></div></div>{url ? <a href={url} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">{type === 'document' ? <Download className="h-4 w-4" /> : <ExternalLink className="h-4 w-4" />}Open</a> : <span className="text-sm text-amber-700">Unavailable</span>}</article>
}
