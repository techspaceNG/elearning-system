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
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Your Assignments</h1>
          <p className="text-slate-500 font-medium mt-1">Manage and track your coursework progress</p>
        </div>
        <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl">
          <CheckSquare className="w-8 h-8" />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {assignments.length > 0 ? assignments.map((assignment: any) => (
          <StudentAssignmentCard 
            key={assignment.id} 
            assignment={assignment} 
            initialIsSubmitted={submissionsMap.has(assignment.id)}
            initialScore={submissionsMap.get(assignment.id)?.score}
          />
        )) : (
          <p className="text-slate-500">No active assignments.</p>
        )}
      </div>
    </div>
  )
}
