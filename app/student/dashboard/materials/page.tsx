import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { adminDb } from "@/lib/firebase/admin"
import { FileText, Download, ChevronRight, BookOpen } from "lucide-react"

export const dynamic = 'force-dynamic'

export default async function MaterialsPage() {
  const materialsSnapshot = await adminDb.collection("materials").limit(10).get()
  const materials = materialsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      {/* Premium Header Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-blue-800 p-10 text-white shadow-xl">
        <div className="relative z-10 flex items-center justify-between">
          <div className="max-w-xl">
            <h1 className="text-4xl font-extrabold tracking-tight">Resource Library</h1>
            <p className="text-indigo-100 font-medium mt-3 text-lg leading-relaxed">
              Access your textbooks, lecture slides, and curated study guides to excel in your coursework.
            </p>
          </div>
          <div className="hidden lg:flex p-5 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-inner">
            <FileText className="w-12 h-12 text-white" />
          </div>
        </div>
        {/* Decorative background elements */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-400/20 rounded-full blur-3xl" />
      </div>
      
      {/* Materials Grid Area */}
      <div>
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="h-8 w-1.5 bg-indigo-600 rounded-full" />
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Available Resources</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {materials.length > 0 ? materials.map((material: any) => (
            <Card key={material.id} className="border-none shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-500 overflow-hidden group bg-white rounded-3xl">
              <div className="h-3 bg-gradient-to-r from-indigo-500 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              <CardHeader className="p-8 pb-4">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">Study Material</span>
                </div>
                <CardTitle className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors tracking-tight uppercase line-clamp-2 min-h-[3.5rem]">
                  {material.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8 pt-0">
                <div className="h-px bg-slate-100 w-full mb-6" />
                <div className="flex items-center justify-between">
                   <a 
                     href={material.fileUrl} 
                     target="_blank" 
                     rel="noreferrer" 
                     className="group/btn flex items-center justify-center gap-2 bg-indigo-600 text-white rounded-2xl px-6 py-3.5 text-sm hover:bg-indigo-700 font-bold transition-all shadow-lg shadow-indigo-100 hover:shadow-indigo-300 w-full"
                   >
                     <Download className="w-5 h-5" />
                     Download Access
                     <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                   </a>
                </div>
              </CardContent>
            </Card>
          )) : (
            <div className="col-span-full bg-slate-50 rounded-[3rem] p-20 text-center border-4 border-dashed border-slate-200/50">
              <div className="bg-white p-6 rounded-3xl shadow-sm inline-block mb-6">
                <FileText className="w-16 h-16 text-indigo-200" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">No Resources Yet</h3>
              <p className="text-slate-500 font-medium max-w-sm mx-auto">
                Check back soon! Your instructors haven't uploaded any materials for this section yet.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
