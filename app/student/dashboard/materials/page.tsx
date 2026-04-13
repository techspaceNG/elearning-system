import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { adminDb } from "@/lib/firebase/admin"
import { FileText, Download, ChevronRight, BookOpen } from "lucide-react"

export const dynamic = 'force-dynamic'

export default async function MaterialsPage() {
  const materialsSnapshot = await adminDb.collection("materials").limit(10).get()
  const materials = materialsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Section */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Course Materials</h1>
          <p className="text-slate-500 font-medium mt-1">Access textbooks, slides, and study guides</p>
        </div>
        <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
          <FileText className="w-8 h-8" />
        </div>
      </div>
      
      {/* Materials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {materials.length > 0 ? materials.map((material: any) => (
          <Card key={material.id} className="border-none shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group bg-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors tracking-tight uppercase">
                {material.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em] mb-4">
                <BookOpen className="w-3 h-3 text-indigo-500" />
                <span>Resources</span>
              </div>
              
              <div className="flex items-center justify-between mt-auto">
                 <a 
                   href={material.fileUrl} 
                   target="_blank" 
                   rel="noreferrer" 
                   className="group/btn flex items-center gap-2 bg-indigo-600 text-white rounded-xl px-5 py-2.5 text-sm hover:bg-indigo-700 font-bold transition-all shadow-lg shadow-indigo-100 hover:shadow-indigo-200"
                 >
                   <Download className="w-4 h-4" />
                   Download File
                   <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                 </a>
              </div>
            </CardContent>
          </Card>
        )) : (
          <div className="col-span-full bg-slate-100/50 rounded-3xl p-12 text-center border-2 border-dashed border-slate-200">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 font-medium text-lg">No materials have been uploaded yet.</p>
            <p className="text-slate-400 text-sm mt-1">Check back later for course updates.</p>
          </div>
        )}
      </div>
    </div>
  )
}
