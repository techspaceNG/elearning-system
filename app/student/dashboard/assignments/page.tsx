import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { adminAuth, adminDb } from "@/lib/firebase/admin"
import { cookies } from "next/headers"
import { StudentAssignmentCard } from "@/components/StudentAssignmentCard"
import { CheckSquare } from "lucide-react"

export const dynamic = 'force-dynamic'

export default async function AssignmentsPage() {
  const cookieStore = await cookies()
  const session = cookieStore.get("__session")?.value
  const decodedToken = session ? await adminAuth.verifySessionCookie(session) : null
  const uid = decodedToken?.uid

  const assignmentsSnapshot = await adminDb.collection("assignments").limit(20).get()
  const assignments = assignmentsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))

  const submissionsSnapshot = uid ? await adminDb.collection("submissions").where("studentId", "==", uid).get() : { docs: [] }
  const submissionsMap = new Map(submissionsSnapshot.docs.map(doc => {
    const data = doc.data();
    return [data.assignmentId, { isSubmitted: true, score: data.score }];
  }))

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      {/* Premium Header Section */}
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-10 text-white shadow-xl">
        <div className="relative z-10 flex items-center justify-between">
          <div className="max-w-xl">
            <h1 className="text-4xl font-extrabold tracking-tight">Assignments</h1>
            <p className="text-blue-100 font-medium mt-3 text-lg leading-relaxed">
              Track your upcoming deadlines, submit your work, and review your feedback all in one place.
            </p>
          </div>
          <div className="hidden lg:flex p-5 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 shadow-inner">
            <CheckSquare className="w-12 h-12 text-white" />
          </div>
        </div>
        {/* Decorative elements */}
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-blue-300/10 rounded-full blur-2xl" />
      </div>
      
      {/* Content Area */}
      <div>
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="h-8 w-1.5 bg-blue-600 rounded-full" />
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Active Coursework</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
          {assignments.length > 0 ? assignments.map((assignment: any) => (
            <StudentAssignmentCard 
              key={assignment.id} 
              assignment={assignment} 
              initialIsSubmitted={submissionsMap.has(assignment.id)}
              initialScore={submissionsMap.get(assignment.id)?.score}
            />
          )) : (
            <div className="col-span-full bg-slate-50/50 rounded-[3rem] p-20 text-center border-4 border-dashed border-slate-200/50">
              <div className="bg-white p-6 rounded-3xl shadow-sm inline-block mb-6">
                <CheckSquare className="w-16 h-16 text-blue-200" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">No Assignments Yet</h3>
              <p className="text-slate-500 font-medium max-w-md mx-auto">
                Look at you! You're all caught up. New assignments will appear here when they are posted by your instructors.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
