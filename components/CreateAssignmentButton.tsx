'use client'

import { useState } from 'react'
import { createAssignment } from '@/app/lecturer/dashboard/actions'
import { Plus, ClipboardList, X, Calendar, FileText, Loader2, Sparkles } from 'lucide-react'

export function CreateAssignmentButton({ courses }: { courses: {id: string, title: string}[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const [courseId, setCourseId] = useState('')
  const [title, setTitle] = useState('')
  const [question, setQuestion] = useState('')
  const [deadline, setDeadline] = useState('')
  const [totalMarks, setTotalMarks] = useState('100')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!courseId) {
      setError("Please select a course.")
      return
    }

    setLoading(true)
    setError('')
    
    const result = await createAssignment({ title, courseId, deadline, question, totalMarks: Number(totalMarks) })
    
    if (result.error) {
      setError(result.error)
      setLoading(false)
    } else {
      setIsOpen(false)
      setTitle('')
      setCourseId('')
      setDeadline('')
      setQuestion('')
      setTotalMarks('100')
      setLoading(false)
    }
  }

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="group flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl px-6 py-3.5 font-bold transition-all shadow-lg shadow-indigo-200 hover:-translate-y-0.5 active:translate-y-0"
      >
        <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
        New Assignment
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-gradient-to-r from-indigo-700 to-blue-900 p-8 text-white relative">
              <div className="flex items-center gap-3">
                 <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10">
                   <ClipboardList className="w-6 h-6" />
                 </div>
                 <div>
                   <h2 className="text-2xl font-black tracking-tight">New Assignment</h2>
                   <p className="text-indigo-100/70 text-sm font-medium">Create coursework for your students</p>
                 </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="absolute top-8 right-8 p-2 hover:bg-white/10 rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-white/50" />
              </button>
            </div>
            
            <div className="p-8">
              {courses.length === 0 ? (
                 <div className="text-center py-8">
                   <div className="w-16 h-16 bg-slate-50 text-slate-300 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Plus className="w-8 h-8" />
                   </div>
                   <p className="text-slate-500 font-bold mb-6">Create a course before assigning work.</p>
                   <button onClick={() => setIsOpen(false)} className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-black text-sm">Understood</button>
                 </div>
              ) : (
                <form onSubmit={handleCreate} className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Assigned Course</label>
                    <select 
                      value={courseId} 
                      onChange={e => setCourseId(e.target.value)} 
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 font-medium appearance-none cursor-pointer"
                      required
                    >
                      <option value="" disabled>Choose a course...</option>
                      {courses.map(c => (
                        <option key={c.id} value={c.id}>{c.title}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Total grade allocation</label><input type="number" min="1" max="1000" value={totalMarks} onChange={e => setTotalMarks(e.target.value)} required className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 font-medium" /></div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Task Title</label>
                    <input 
                      type="text" 
                      value={title} 
                      onChange={e => setTitle(e.target.value)} 
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 font-medium placeholder:text-slate-400" 
                      placeholder="e.g. Creative Writing Midterm"
                      required 
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Prompt / Instructions</label>
                    <textarea 
                      value={question} 
                      onChange={e => setQuestion(e.target.value)} 
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 font-medium placeholder:text-slate-400 resize-none" 
                      rows={4}
                      placeholder="Specify your requirements here..."
                      required 
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                       <Calendar className="w-3 h-3" /> Submission Deadline
                    </label>
                    <input 
                      type="date" 
                      value={deadline} 
                      onChange={e => setDeadline(e.target.value)} 
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 font-medium" 
                      required 
                    />
                  </div>
                  
                  {error && (
                    <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-red-100 flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-600" />
                      {error}
                    </div>
                  )}

                  <div className="pt-2">
                    <button 
                      type="submit" 
                      disabled={loading}
                      className="w-full bg-slate-900 text-white rounded-2xl px-6 py-4 font-bold hover:bg-slate-800 disabled:opacity-50 transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-2 group/submit font-black text-sm uppercase tracking-widest"
                    >
                      {loading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-amber-400 group-hover:scale-125 transition-transform" />
                          Publish Task
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
