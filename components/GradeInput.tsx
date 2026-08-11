'use client'

import { useState } from 'react'
import { gradeSubmission } from '@/app/lecturer/dashboard/actions'
import { Check, Loader2, Save } from 'lucide-react'

interface GradeInputProps {
  submissionId: string
  initialScore?: number
  totalMarks?: number
}

export function GradeInput({ submissionId, initialScore, totalMarks = 100 }: GradeInputProps) {
  const [score, setScore] = useState(initialScore?.toString() || '')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSave = async () => {
    if (score === '') return
    
    setLoading(true)
    setSuccess(false)
    
    try {
      const res = await gradeSubmission(submissionId, Number(score))
      if (res.error) throw new Error(res.error)
      
      setSuccess(true)
      setTimeout(() => setSuccess(false), 2000)
    } catch (err) {
      console.error(err)
      alert("Failed to save grade")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center gap-2 group/input">
      <div className="relative">
        <input
          type="number"
          value={score}
          onChange={(e) => setScore(e.target.value)}
          className="w-24 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-sm"
          placeholder={`0-${totalMarks}`}
          min="0"
          max={totalMarks}
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-300 pointer-events-none group-focus-within/input:opacity-0 transition-opacity">
          /{totalMarks}
        </div>
      </div>
      <button
        onClick={handleSave}
        disabled={loading || score === ''}
        className="p-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 disabled:opacity-50 transition-all shadow-md active:scale-95 flex items-center justify-center min-w-[40px]"
        title="Save Grade"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : success ? (
          <Check className="w-4 h-4 text-green-400" />
        ) : (
          <Save className="w-4 h-4" />
        )}
      </button>
    </div>
  )
}
