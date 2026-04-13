'use client'

import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { submitAssignment } from '@/app/student/dashboard/actions'
import { useUploadThing } from '@/lib/uploadthing'
import { FileUpload } from '@/components/ui/FileUpload'
import { Calendar, ChevronRight, FileText, Send, CheckCircle2, Clock, MapPin, User, FileDigit } from "lucide-react"

export function StudentAssignmentCard({ assignment, initialIsSubmitted, initialScore }: { assignment: any, initialIsSubmitted: boolean, initialScore?: number }) {
  const [isOpen, setIsOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [studentName, setStudentName] = useState('')
  const [textAnswer, setTextAnswer] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(initialIsSubmitted)
  const [score, setScore] = useState(initialScore)

  const { startUpload } = useUploadThing("materialUploader")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!studentName.trim()) {
      setError("Please enter your name.")
      return
    }

    if (!file && !textAnswer.trim()) {
      setError("Please either type an answer or upload a file.")
      return
    }

    setLoading(true)
    setError('')
    
    try {
      let fileUrl = ''
      
      if (file) {
        const uploadedFiles = await startUpload([file])
        if (!uploadedFiles || uploadedFiles.length === 0) {
          throw new Error("Failed to upload file")
        }
        fileUrl = uploadedFiles[0].url
      }

      const res = await submitAssignment({ 
        assignmentId: assignment.id, 
        studentName,
        textAnswer,
        fileUrl 
      })

      if (res.error) throw new Error(res.error)
      
      setSuccess(true)
      setIsOpen(false)
      setFile(null)
      setStudentName('')
      setTextAnswer('')
    } catch (err: any) {
       setError(err.message)
    } finally {
       setLoading(false)
    }
  }

  const isGraded = score !== undefined && score !== null

  return (
    <>
      <Card className="border-none shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group bg-white">
        <CardHeader className="pb-2">
          <CardTitle className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors tracking-tight uppercase">
            {assignment.title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-slate-500 font-semibold text-xs uppercase tracking-widest mb-4">
            <Calendar className="w-3 h-3 text-blue-500" />
            <span>Due: {new Date(assignment.deadline).toLocaleDateString()}</span>
          </div>

          {assignment.question && (
             <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-sm text-slate-600 italic leading-relaxed mb-6 line-clamp-3">
               "{assignment.question}"
             </div>
          )}
          
          <div className="flex items-center justify-between mt-auto">
            {success ? (
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5 bg-green-50 text-green-700 px-3 py-1.5 rounded-full font-bold text-xs border border-green-200 uppercase tracking-wide">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Submitted
                </div>
                {isGraded && (
                  <div className="flex items-center gap-1.5 bg-blue-600 text-white px-3 py-1.5 rounded-full font-black text-xs shadow-lg shadow-blue-200 uppercase tracking-widest">
                    Grade: {score}/100
                  </div>
                )}
              </div>
            ) : (
              <button 
                onClick={() => setIsOpen(true)}
                className="group/btn flex items-center gap-2 bg-blue-600 text-white rounded-xl px-5 py-2.5 text-sm hover:bg-blue-700 font-bold transition-all shadow-lg shadow-blue-200 hover:shadow-blue-300"
              >
                Start Submission
                <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </button>
            )}
          </div>
        </CardContent>
      </Card>

      {isOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white">
              <h2 className="text-2xl font-bold tracking-tight">Submit Assignment</h2>
              <p className="text-blue-100 text-sm mt-1">{assignment.title}</p>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <User className="w-3 h-3" /> Student Full Name
                </label>
                <input 
                  type="text" 
                  value={studentName} 
                  onChange={e => setStudentName(e.target.value)} 
                  className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 placeholder:text-slate-400" 
                  placeholder="e.g. John Doe"
                  required 
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <FileText className="w-3 h-3" /> Your Response (Optional)
                </label>
                <textarea 
                  value={textAnswer} 
                  onChange={e => setTextAnswer(e.target.value)} 
                  className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 placeholder:text-slate-400 resize-none" 
                  rows={4}
                  placeholder="Type your answer directly here if no file is needed..."
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <FileDigit className="w-3 h-3" /> Upload Document
                </label>
                <div className="bg-slate-50 rounded-2xl p-6 border-2 border-dashed border-slate-200 hover:border-blue-400 transition-colors group/upload relative">
                  <input 
                    type="file" 
                    onChange={e => e.target.files && setFile(e.target.files[0])}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    accept=".pdf,.doc,.docx"
                  />
                  <div className="text-center">
                    <div className="bg-white w-12 h-12 rounded-full shadow-sm flex items-center justify-center mx-auto mb-3 group-hover/upload:scale-110 transition-transform">
                      <Send className="w-5 h-5 text-blue-600" />
                    </div>
                    <p className="text-sm font-bold text-slate-700">Click to upload or drag & drop</p>
                    <p className="text-xs text-slate-400 mt-1">PDF, DOCX up to 16MB</p>
                  </div>
                </div>
                {file && (
                  <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 p-3 rounded-xl">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium text-blue-700 truncate flex-1">{file.name}</span>
                    <button type="button" onClick={() => setFile(null)} className="text-blue-400 hover:text-blue-600 font-bold text-sm px-2">×</button>
                  </div>
                )}
              </div>
              
              {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-medium border border-red-100 flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                   {error}
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => setIsOpen(false)}
                  className="flex-1 px-6 py-3 text-slate-500 hover:text-slate-700 font-bold text-sm transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={loading || (!file && !textAnswer.trim())}
                  className="flex-[2] px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 text-sm font-bold transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Confirm Submission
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
