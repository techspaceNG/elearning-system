'use client'

import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { deleteAssignment, extendAssignmentDeadline, updateAssignment } from '@/app/lecturer/dashboard/actions'
import { Edit2, Trash2, Calendar, FileText, ChevronRight, Save, X } from 'lucide-react'

export function AssignmentCard({ assignment }: { assignment: any }) {
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(assignment.title)
  const [deadline, setDeadline] = useState(assignment.deadline)
  const [question, setQuestion] = useState(assignment.question || '')
  const [totalMarks, setTotalMarks] = useState(String(assignment.totalMarks || 100))
  
  const [loading, setLoading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [extending, setExtending] = useState(false)

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const res = await updateAssignment(assignment.id, { title, deadline, question, totalMarks: Number(totalMarks) })
    if (res.success) {
      setIsEditing(false)
    }
    setLoading(false)
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this assignment?')) return;
    setIsDeleting(true)
    await deleteAssignment(assignment.id)
    setIsDeleting(false)
  }
  const extend = async () => { const value = prompt('New deadline (YYYY-MM-DD):', String(assignment.deadline || '').slice(0, 10)); if (!value) return; setExtending(true); await extendAssignmentDeadline(assignment.id, value); setExtending(false) }

  if (isEditing) {
    return (
      <Card className="border-blue-500 shadow-xl animate-in fade-in zoom-in-95 rounded-3xl overflow-hidden bg-white">
        <CardContent className="p-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Edit2 className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Edit Assignment</h3>
          </div>
          <form onSubmit={handleUpdate} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Assignment Title</label>
              <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-slate-900" required />
            </div>
            <div className="space-y-2"><label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Total grade allocation</label><input type="number" min="1" max="1000" value={totalMarks} onChange={e => setTotalMarks(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-slate-900" required /></div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Question / Instructions</label>
              <textarea value={question} onChange={e => setQuestion(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-slate-900 resize-none" rows={4} required />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Deadline Date</label>
              <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-slate-900" required />
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-50">
              <button type="button" onClick={() => setIsEditing(false)} className="flex items-center gap-2 px-6 py-3 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-2xl transition-all">
                <X className="w-4 h-4" />
                Cancel
              </button>
              <button type="submit" disabled={loading} className="flex items-center gap-2 px-8 py-3 text-sm font-bold bg-slate-900 text-white rounded-2xl shadow-lg hover:bg-slate-800 transition-all disabled:opacity-50">
                {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
                Save Changes
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={`border-none shadow-sm hover:shadow-md transition-all duration-300 rounded-3xl overflow-hidden bg-white group ${isDeleting ? "opacity-50 pointer-events-none" : ""}`}>
      <CardHeader className="flex flex-row items-start justify-between pb-4 border-b border-slate-50">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-blue-600 font-bold text-[10px] uppercase tracking-[0.2em]">
            <FileText className="w-3 h-3" />
            <span>Curriculum Task</span>
          </div>
          <CardTitle className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">
            {assignment.title}
          </CardTitle>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setIsEditing(true)} className="p-2.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl transition-all border border-slate-100 shadow-sm" title="Edit">
            <Edit2 className="w-4 h-4" />
          </button>
          <button onClick={handleDelete} disabled={isDeleting} className="p-2.5 bg-red-50 hover:bg-red-100 text-red-500 rounded-xl transition-all border border-red-50 shadow-sm" title="Delete">
            <Trash2 className="w-4 h-4" />
          </button>
          <button onClick={extend} disabled={extending} className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200 disabled:opacity-50">Extend</button>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
         <div className="flex items-center gap-2 bg-amber-50 text-amber-700 px-4 py-2 rounded-xl border border-amber-100 mb-6 w-fit">
            <Calendar className="w-3.5 h-3.5" />
            <span className="text-xs font-bold uppercase tracking-tight">
              Due: {new Date(assignment.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
         </div>

         {assignment.question && (
           <div className="relative group/q">
             <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 text-sm font-medium text-slate-700 whitespace-pre-wrap leading-relaxed">
               {assignment.question}
             </div>
             <div className="absolute top-3 right-3 opacity-20 group-hover/q:opacity-100 transition-opacity">
               <FileText className="w-4 h-4 text-slate-400" />
             </div>
           </div>
         )}

         <div className="mt-6 flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-widest">Total: {assignment.totalMarks || 100} marks</span>
            <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest bg-slate-50 px-2 py-1 rounded-lg">
               ID: {assignment.id.substring(0, 8)}
            </div>
         </div>
      </CardContent>
    </Card>
  )
}
