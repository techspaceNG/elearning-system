import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { adminAuth, adminDb } from "@/lib/firebase/admin"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { GradeInput } from "@/components/GradeInput"
import { SubmissionModal } from "@/components/SubmissionModal"
import { CheckCircle, Clock, Download, GraduationCap, ChevronRight, Search } from "lucide-react"

export const dynamic = 'force-dynamic'

export default async function LecturerGradesPage() {
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get('__session')?.value

  if (!sessionCookie) redirect('/login')

  let uid = ''
  try {
    const claims = await adminAuth.verifySessionCookie(sessionCookie, true)
    uid = claims.uid
  } catch (err) {
    redirect('/login')
  }

  // 1. Get Lecturer's assignments
  const assignmentsSnapshot = await adminDb.collection("assignments").where("lecturerId", "==", uid).get();
  const assignmentsMap = assignmentsSnapshot.docs.reduce((acc, doc) => {
    acc[doc.id] = doc.data().title;
    return acc;
  }, {} as Record<string, string>);

  const assignmentIds = Object.keys(assignmentsMap);

  // 2. Get submissions for those assignments
  let submissions: any[] = [];
  let indexError = false;

  if (assignmentIds.length > 0) {
    try {
      const submissionsSnapshot = await adminDb.collection("submissions")
        .where("assignmentId", "in", assignmentIds)
        .orderBy("submittedAt", "desc")
        .get();
      
      submissions = submissionsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (err: any) {
      if (err.message?.includes('index')) {
        indexError = true;
      } else {
        throw err;
      }
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Section */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Grade Submissions</h1>
          <p className="text-slate-500 font-medium mt-1">Review and score student work across your courses</p>
        </div>
        <div className="p-4 bg-green-50 text-green-600 rounded-2xl">
          <CheckCircle className="w-8 h-8" />
        </div>
      </div>
      
      <Card className="border-none shadow-sm bg-white rounded-3xl overflow-hidden">
        <CardHeader className="border-b border-slate-50 pb-4 px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
               <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                 <GraduationCap className="w-5 h-5" />
               </div>
               <CardTitle className="text-lg font-bold uppercase tracking-tight">Recent Submissions</CardTitle>
            </div>
            {!indexError && submissions.length > 0 && (
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full">
                {submissions.length} Submissions Found
              </span>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {indexError ? (
            <div className="p-12 text-center max-w-lg mx-auto">
              <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                 <Clock className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Firestore Index Required</h3>
              <p className="text-slate-500 font-medium mb-8">
                To sort submissions by date, we need to create a composite index in your Firebase console.
              </p>
              <a 
                href="https://console.firebase.google.com/v1/r/project/elearning-4b7ff/firestore/indexes?create_composite=ClNwcm9qZWN0cy9lbGVhcm5pbmctNGI3ZmYvZGF0YWJhc2VzLyhkZWZhdWx0KS9jb2xsZWN0aW9uR3JvdXBzL3N1Ym1pc3Npb25zL2luZGV4ZXMvXxABGhAKDGFzc2lnbm1lbnRJZBABGg8KC3N1Ym1pdHRlZEF0EAIaDAoIX19uYW1lX18QAg"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
              >
                Create Required Index
                <ChevronRight className="w-4 h-4" />
              </a>
              <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mt-6">
                Refresh this page after 3-5 minutes
              </p>
            </div>
          ) : submissions.length > 0 ? (
            <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
              <div className="inline-block min-w-full align-middle">
                <table className="min-w-full text-left">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Student Name</th>
                    <th className="py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Assignment</th>
                    <th className="py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Submitted Date</th>
                    <th className="py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Content</th>
                    <th className="py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Grading</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {submissions.map((sub) => (
                    <tr key={sub.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="py-5 px-8">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs uppercase">
                               {sub.studentName?.charAt(0) || 'A'}
                            </div>
                            <span className="text-sm font-bold text-slate-900">{sub.studentName || 'Anonymous Student'}</span>
                         </div>
                      </td>
                      <td className="py-5 px-8">
                         <div className="flex flex-col">
                            <span className="text-sm font-bold text-slate-700 uppercase tracking-tight">{assignmentsMap[sub.assignmentId] || 'Unit Task'}</span>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">ID: {sub.assignmentId.substring(0, 8)}</span>
                         </div>
                      </td>
                      <td className="py-5 px-8">
                         <div className="flex items-center gap-2 text-slate-500 font-medium text-sm">
                            <Clock className="w-4 h-4 text-slate-300" />
                            {new Date(sub.submittedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                         </div>
                      </td>
                      <td className="py-5 px-8">
                        <div className="flex items-center gap-3">
                          {sub.fileUrl && (
                            <a 
                              href={sub.fileUrl} 
                              target="_blank" 
                              rel="noreferrer" 
                              className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-all border border-blue-100"
                              title="Download Submission"
                            >
                              <Download className="w-4 h-4" />
                            </a>
                          )}
                          {sub.textAnswer && (
                            <SubmissionModal textAnswer={sub.textAnswer} />
                          )}
                        </div>
                      </td>
                      <td className="py-5 px-8">
                         <div className="flex flex-col gap-2 min-w-[120px]">
                            <div className="flex items-center gap-2 mb-1">
                               {sub.score !== undefined && sub.score !== null ? (
                                 <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-100">
                                   <div className="w-1.5 h-1.5 rounded-full bg-green-600" />
                                   Graded
                                 </span>
                               ) : (
                                 <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-amber-600 bg-amber-50 px-2 py-1 rounded-full border border-amber-100">
                                   <div className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
                                   Pending
                                 </span>
                               )}
                            </div>
                            <GradeInput 
                              submissionId={sub.id} 
                              initialScore={sub.score} totalMarks={Number(assignmentsSnapshot.docs.find((doc) => doc.id === sub.assignmentId)?.data().totalMarks || 100)}
                            />
                         </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          ) : (
            <div className="p-20 text-center">
              <div className="w-16 h-16 bg-slate-50 text-slate-300 rounded-3xl flex items-center justify-center mx-auto mb-6">
                 <Search className="w-8 h-8" />
              </div>
              <p className="text-slate-500 font-bold text-lg">No submissions yet.</p>
              <p className="text-slate-400 text-sm mt-1">Students have not submitted any work for your assignments yet.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
