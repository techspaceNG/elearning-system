'use client'

import { useState } from 'react'
import { Eye, X } from 'lucide-react'

export function SubmissionModal({ textAnswer }: { textAnswer: string }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="p-2 bg-slate-50 text-slate-600 rounded-xl hover:bg-slate-100 transition-all border border-slate-100" 
        title="View Text Answer"
      >
        <Eye className="w-4 h-4" />
      </button>

      {isOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in cursor-default"
          onClick={() => setIsOpen(false)}
        >
          <div 
            className="bg-white w-full max-w-2xl rounded-3xl p-8 shadow-2xl relative animate-in zoom-in-95 duration-300" 
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-lg font-bold text-slate-900 uppercase tracking-tight">Student Submission</h4>
              <button 
                className="p-2 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors" 
                onClick={() => setIsOpen(false)}
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto text-slate-700 font-medium leading-relaxed whitespace-pre-wrap bg-slate-50 p-6 rounded-2xl border border-slate-100">
              {textAnswer}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
