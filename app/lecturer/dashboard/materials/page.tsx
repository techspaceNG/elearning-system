import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { adminAuth, adminDb } from "@/lib/firebase/admin"
import { cookies } from "next/headers"
import { MaterialManager } from "@/components/MaterialManager"
import { FileText, Plus, BookOpen, ExternalLink, ChevronRight, Video, AudioLines } from "lucide-react"

export const dynamic = 'force-dynamic'

function materialLabel(mediaType: unknown) {
  return mediaType === 'video' ? 'Video lesson' : mediaType === 'audio' ? 'Audio lesson' : 'Document'
}

export default async function LecturerMaterialsPage() {
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get('__session')?.value
  let uid = ''
  if (sessionCookie) {
    try {
      const claims = await adminAuth.verifySessionCookie(sessionCookie, true)
      uid = claims.uid
    } catch {}
  }
  
  const coursesSnapshot = await adminDb.collection("courses").where("lecturerId", "==", uid).get()
  const courses = coursesSnapshot.docs.map(doc => ({ id: doc.id, title: doc.data().title }))

  const materialsSnapshot = await adminDb.collection("materials").where("lecturerId", "==", uid).limit(20).get()
  const materials = materialsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Section */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Manage Materials</h1>
          <p className="text-slate-500 font-medium mt-1">Upload and organize your course resources</p>
        </div>
        <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl">
          <FileText className="w-8 h-8" />
        </div>
      </div>
      
      {/* Upload Section */}
      <Card className="border-none shadow-sm bg-white rounded-3xl overflow-hidden">
        <CardHeader className="border-b border-slate-50 pb-4">
          <div className="flex items-center gap-3 text-slate-900">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Plus className="w-5 h-5" />
            </div>
            <CardTitle className="text-lg font-bold uppercase tracking-tight">Upload New Material</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <MaterialManager courses={courses} />
        </CardContent>
      </Card>

      {/* Materials List Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            Recent Uploads
          </h2>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full">
            {materials.length} Items
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {materials.length > 0 ? materials.map((material: any) => (
            <Card key={material.id} className="border-none shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group bg-white rounded-3xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">
                  {material.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em] mb-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  {material.mediaType === 'video' ? <Video className="h-3.5 w-3.5" /> : material.mediaType === 'audio' ? <AudioLines className="h-3.5 w-3.5" /> : <FileText className="h-3.5 w-3.5" />}
                  <span>{materialLabel(material.mediaType)}</span>
                </div>
                
                <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
                   <a 
                     href={material.fileUrl} 
                     target="_blank" 
                     rel="noreferrer" 
                     className="group/btn flex items-center gap-2 bg-slate-900 text-white rounded-xl px-5 py-2.5 text-sm hover:bg-slate-800 font-bold transition-all"
                   >
                     <ExternalLink className="w-4 h-4" />
                     View File
                     <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                   </a>
                   <div className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter">
                     ID: {material.id.substring(0, 8)}
                   </div>
                </div>
              </CardContent>
            </Card>
          )) : (
            <div className="col-span-full bg-slate-50/50 rounded-3xl p-12 text-center border-2 border-dashed border-slate-200">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 font-medium text-lg">No materials uploaded yet.</p>
              <p className="text-slate-400 text-sm mt-1">Files you upload will appear here for students.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
