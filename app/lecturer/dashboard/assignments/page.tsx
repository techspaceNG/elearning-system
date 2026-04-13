import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { adminAuth, adminDb } from "@/lib/firebase/admin"
import { cookies } from "next/headers"
import { CreateAssignmentButton } from "@/components/CreateAssignmentButton"
import { AssignmentCard } from "@/components/AssignmentCard"
import { ClipboardList, Plus, BookOpen } from "lucide-react"

export const dynamic = 'force-dynamic'

export default async function LecturerAssignmentsPage() {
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

  const assignmentsSnapshot = await adminDb.collection("assignments").where("lecturerId", "==", uid).limit(20).get()
  const assignments = assignmentsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Section */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Manage Assignments</h1>
          <p className="text-slate-500 font-medium mt-1">Create and track coursework for your students</p>
        </div>
        <div className="flex items-center gap-4">
          <CreateAssignmentButton courses={courses} />
          <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
            <ClipboardList className="w-8 h-8" />
          </div>
        </div>
      </div>

      {/* Assignments List */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            Active Assignments
          </h2>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full">
            {assignments.length} Total
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {assignments.length > 0 ? assignments.map((assignment: any) => (
            <AssignmentCard key={assignment.id} assignment={assignment} />
          )) : (
            <div className="col-span-full bg-slate-50/50 rounded-3xl p-12 text-center border-2 border-dashed border-slate-200">
              <ClipboardList className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 font-medium text-lg">No assignments created yet.</p>
              <p className="text-slate-400 text-sm mt-1 mb-8">Click the button above to create your first assignment.</p>
              <CreateAssignmentButton courses={courses} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
