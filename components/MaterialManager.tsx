'use client'

import { useState } from 'react'
import { FileUpload } from '@/components/ui/FileUpload'
import { createMaterial } from '@/app/lecturer/dashboard/actions'
import { useUploadThing } from '@/lib/uploadthing'

export function MaterialManager({ courses }: { courses: {id: string, title: string}[] }) {
  const [courseId, setCourseId] = useState('')
  const [title, setTitle] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [mediaType, setMediaType] = useState<'document' | 'audio' | 'video'>('document')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const { startUpload } = useUploadThing("materialUploader")

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!courseId || !title || !file) {
      setError("Please fill all fields and select a file.")
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      // 1. Upload to Storage
      const uploadedFiles = await startUpload([file])
      
      if (!uploadedFiles || uploadedFiles.length === 0) {
        throw new Error("Failed to upload file. Please try again.")
      }

      // 2. Save metadata to Firestore
      const res = await createMaterial({ title, courseId, fileUrl: uploadedFiles[0].url, mediaType })
      if (res.error) throw new Error(res.error)

      setSuccess("Material uploaded successfully!")
      setTitle('')
      setFile(null)
      setCourseId('')
      setMediaType('document')
      
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (courses.length === 0) {
    return <p className="text-slate-500">You must create a course before you can upload materials.</p>
  }

  return (
    <form onSubmit={handleUpload} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Select Course</label>
          <select 
            value={courseId} 
            onChange={e => setCourseId(e.target.value)} 
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-slate-900 shadow-sm appearance-none cursor-pointer"
            required
          >
            <option value="" disabled>Choose a course...</option>
            {courses.map(c => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Material type</label>
          <select
            value={mediaType}
            onChange={e => { setMediaType(e.target.value as 'document' | 'audio' | 'video'); setFile(null) }}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-slate-900 shadow-sm appearance-none cursor-pointer"
          >
            <option value="document">Document</option>
            <option value="audio">Audio lesson</option>
            <option value="video">Video lesson</option>
          </select>
        </div>
        
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Material Title</label>
          <input 
            type="text" 
            value={title} 
            onChange={e => setTitle(e.target.value)} 
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-slate-900 placeholder:text-slate-400 shadow-sm" 
            placeholder="e.g. Chapter 1 Notes"
            required 
          />
        </div>
      </div>

      <div className="space-y-2">
         <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Resource File</label>
         <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl p-8 hover:bg-slate-100/50 transition-colors">
           <FileUpload 
             accept={mediaType === 'video' ? 'video/*' : mediaType === 'audio' ? 'audio/*' : '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt'}
             label={mediaType === 'video' ? 'MP4, WebM, or other video up to 512MB' : mediaType === 'audio' ? 'MP3, WAV, or other audio up to 128MB' : 'PDF, Office documents, or text up to 16MB'}
             onChange={e => {
               const selected = e.target.files?.[0]
               if (!selected) return
               const typeMatches = mediaType === 'video' ? selected.type.startsWith('video/') : mediaType === 'audio' ? selected.type.startsWith('audio/') : !selected.type.startsWith('audio/') && !selected.type.startsWith('video/')
               const limit = mediaType === 'video' ? 512 * 1024 * 1024 : mediaType === 'audio' ? 128 * 1024 * 1024 : 16 * 1024 * 1024
               if (!typeMatches || selected.size > limit) {
                 setFile(null)
                 setError(`Choose a ${mediaType} file within the stated size limit.`)
                 e.target.value = ''
                 return
               }
               setError('')
               setFile(selected)
             }} 
           />
           {file && (
             <div className="mt-4 flex items-center gap-2 text-green-600 bg-green-50 p-3 rounded-xl border border-green-100 animate-in zoom-in duration-300">
               <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
               <span className="text-xs font-bold uppercase tracking-tight">Selected: {file.name}</span>
             </div>
           )}
         </div>
      </div>

      <div className="flex flex-col gap-3">
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-sm font-medium border border-red-100 flex items-center gap-2 animate-in shake duration-500">
            <div className="w-1.5 h-1.5 rounded-full bg-red-600" />
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-50 text-green-600 p-4 rounded-2xl text-sm font-medium border border-green-100 flex items-center gap-2 animate-in slide-in-from-top-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-600" />
            {success}
          </div>
        )}

        <button 
          type="submit" 
          disabled={loading}
          className="group w-full md:w-auto self-end bg-slate-900 text-white rounded-2xl px-8 py-4 font-bold transition-all shadow-lg hover:bg-slate-800 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:translate-y-0 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Publishing...
            </>
          ) : (
            <>
              Publish Material
              <div className="w-2 h-2 rounded-full bg-blue-400 group-hover:scale-150 transition-transform" />
            </>
          )}
        </button>
      </div>
    </form>
  )
}
