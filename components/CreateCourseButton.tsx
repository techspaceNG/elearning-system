'use client'

import { useState } from 'react'
import { createCourse } from '@/app/lecturer/dashboard/actions'
import { Plus, BookOpen, X, Sparkles, Loader2 } from 'lucide-react'

export function CreateCourseButton() {
  const [isOpen, setIsOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    const result = await createCourse({ title, description })
    
    if (result.error) {
      setError(result.error)
      setLoading(false)
    } else {
      setIsOpen(false)
      setTitle('')
      setDescription('')
      setLoading(false)
    }
  }

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="group flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl px-6 py-3.5 font-bold transition-all shadow-lg shadow-blue-200 hover:-translate-y-0.5 active:translate-y-0"
      >
        <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
        New Course
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-gradient-to-r from-blue-700 to-indigo-900 p-8 text-white relative">
              <div className="flex items-center gap-3">
                 <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10">
                   <BookOpen className="w-6 h-6" />
                 </div>
                 <div>
                   <h2 className="text-2xl font-black tracking-tight">Create Course</h2>
                   <p className="text-blue-100/70 text-sm font-medium">Add a new curriculum to your portal</p>
                 </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="absolute top-8 right-8 p-2 hover:bg-white/10 rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-white/50" />
              </button>
            </div>
            
            <form onSubmit={handleCreate} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Course Identification</label>
                <input 
                  type="text" 
                  value={title} 
                  onChange={e => setTitle(e.target.value)} 
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900 font-medium placeholder:text-slate-400" 
                  placeholder="e.g. Intro to Quantum Computing"
                  required 
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Syllabus Overview</label>
                <textarea 
                  value={description} 
                  onChange={e => setDescription(e.target.value)} 
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900 font-medium placeholder:text-slate-400 resize-none" 
                  rows={4}
                  placeholder="What will students achieve in this course?"
                  required 
                />
              </div>
              
              {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-xs font-bold border border-red-100 flex items-center gap-2 animate-in shake duration-500">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-600" />
                  {error}
                </div>
              )}

              <div className="pt-2">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full bg-slate-900 text-white rounded-2xl px-6 py-4 font-bold hover:bg-slate-800 disabled:opacity-50 transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-2 group/submit"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-blue-400 group-hover:scale-125 transition-transform" />
                      Initialize Course
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
