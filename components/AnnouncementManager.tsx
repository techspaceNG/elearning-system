'use client'

import { useState, useTransition } from 'react'
import { Megaphone } from 'lucide-react'
import { createAnnouncement } from '@/app/lecturer/dashboard/actions'

export function AnnouncementManager({ courses }: { courses: { id: string; title: string }[] }) {
  const [courseId, setCourseId] = useState(courses[0]?.id || '')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [message, setMessage] = useState('')
  const [isPending, startTransition] = useTransition()
  function submit(event: React.FormEvent) { event.preventDefault(); setMessage(''); startTransition(async () => { const result = await createAnnouncement({ courseId, title, body }); setMessage(result.error || 'Announcement published.'); if (result.success) { setTitle(''); setBody('') } }) }
  return <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-center gap-3"><span className="rounded-xl bg-slate-100 p-2.5"><Megaphone className="h-5 w-5" /></span><div><h2 className="font-semibold text-slate-950">Post an announcement</h2><p className="text-sm text-slate-500">Visible only to students enrolled in the selected course.</p></div></div><div className="mt-5 space-y-3"><select value={courseId} onChange={(event) => setCourseId(event.target.value)} required className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="">Select course</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}</select><input value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={160} placeholder="Announcement title" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /><textarea value={body} onChange={(event) => setBody(event.target.value)} required maxLength={5000} rows={4} placeholder="Write your announcement" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /><button disabled={isPending || !courses.length} className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50">{isPending ? 'Publishing…' : 'Publish announcement'}</button>{message && <p role="status" className="text-sm text-slate-600">{message}</p>}</div></form>
}
