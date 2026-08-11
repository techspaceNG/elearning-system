import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { adminAuth, adminDb } from "@/lib/firebase/admin"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { Bell, BookOpen, CheckSquare, Clock, GraduationCap, Plus, ChevronRight } from "lucide-react"

export const dynamic = 'force-dynamic'

export default async function LecturerDashboard() {
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get('__session')?.value

  if (!sessionCookie) redirect('/login')

  let uid = ''
  let fullName = 'Lecturer'
  try {
    const claims = await adminAuth.verifySessionCookie(sessionCookie, true)
    uid = claims.uid
    const userDoc = await adminDb.collection('profiles').doc(uid).get()
    if (userDoc.exists) {
      fullName = userDoc.data()?.fullName || 'Lecturer'
    }
  } catch (err) {
    redirect('/login')
  }

  // Fetch Courses
  const coursesSnapshot = await adminDb.collection("courses").where("lecturerId", "==", uid).get();
  const courses = coursesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  // Fetch Assignments for this lecturer
  const assignmentsSnapshot = await adminDb.collection("assignments").where("lecturerId", "==", uid).get();
  const assignmentIds = assignmentsSnapshot.docs.map(doc => doc.id);

  // Fetch Submissions stats
  let submissionsCount = 0;
  let pendingGradesCount = 0;
  if (assignmentIds.length > 0) {
    const submissionsSnapshot = await adminDb.collection("submissions")
      .where("assignmentId", "in", assignmentIds)
      .get();
    
    submissionsCount = submissionsSnapshot.size;
    pendingGradesCount = submissionsSnapshot.docs.filter(doc => doc.data().score === undefined || doc.data().score === null).length;
  }

  const stats = [
    { label: "My Courses", value: courses.length, icon: BookOpen, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Total Submissions", value: submissionsCount, icon: CheckSquare, color: "text-indigo-600", bg: "bg-indigo-50" },
    { label: "Pending Grades", value: pendingGradesCount, icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
  ]
  const lecturerNotifications = (await adminDb.collection('notifications').where('recipientId', '==', uid).get()).docs.map((doc) => ({ id: doc.id, ...doc.data() })).filter((notification: any) => !notification.expiresAt || new Date(notification.expiresAt).getTime() > Date.now()).sort((first: any, second: any) => new Date(second.createdAt || 0).getTime() - new Date(first.createdAt || 0).getTime()).slice(0, 5)

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-700 via-blue-800 to-indigo-950 rounded-3xl p-8 md:p-12 shadow-2xl shadow-blue-900/20">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">
              Welcome back, <span className="text-blue-300">Prof. {fullName}</span>!
            </h1>
            <p className="text-blue-100/70 font-medium max-w-md">
              Manage your courses, track student progress, and grade assignments effortlessly.
            </p>
          </div>
          <p className="rounded-xl bg-white/10 px-4 py-3 text-sm font-medium text-blue-100">Courses are assigned by the administrator.</p>
        </div>
        
        {/* Decorative Circles */}
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/4 w-48 h-48 bg-blue-400/10 rounded-full blur-2xl" />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-none shadow-sm hover:shadow-md transition-all duration-300 group bg-white rounded-3xl overflow-hidden">
            <CardContent className="p-6 flex items-center gap-5">
              <div className={`${stat.bg} ${stat.color} p-4 rounded-2xl group-hover:scale-110 transition-transform duration-300`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-slate-500 font-bold text-xs uppercase tracking-widest">{stat.label}</p>
                <p className="text-3xl font-black text-slate-900 mt-1">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {lecturerNotifications.length > 0 && <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><div className="mb-4 flex items-center gap-2"><Bell className="h-5 w-5 text-[#0071e3]" /><h2 className="text-lg font-semibold text-slate-950">Recent notifications</h2></div><div className="space-y-3">{lecturerNotifications.map((notification: any) => <article key={notification.id} className="rounded-2xl bg-slate-50 px-4 py-3"><p className="text-sm font-semibold text-slate-900">{notification.title}</p><p className="mt-1 text-sm text-slate-600">{notification.body}</p></article>)}</div></section>}

      {/* Courses Management */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <BookOpen className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Experience Management</h2>
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full">
            {courses.length} Active Courses
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.length > 0 ? courses.map((course: any) => (
            <Card key={course.id} className="border-none shadow-sm hover:shadow-lg transition-all duration-500 group bg-white rounded-3xl overflow-hidden flex flex-col h-full">
              <div className="h-32 bg-gradient-to-br from-slate-50 to-slate-100 relative overflow-hidden flex items-center justify-center">
                 <div className="p-4 bg-white shadow-sm rounded-2xl z-10 group-hover:scale-110 transition-transform duration-500">
                    <GraduationCap className="w-8 h-8 text-blue-600" />
                 </div>
                 {/* Decorative pattern */}
                 <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]" />
              </div>
              <CardHeader className="pb-2">
                <CardTitle className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">
                  {course.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col flex-1">
                <p className="text-slate-600 font-medium text-sm leading-relaxed mb-6 line-clamp-2">
                  {course.description || "No description provided for this course."}
                </p>
                <div className="mt-auto pt-6 border-t border-slate-50 flex items-center justify-between">
                   <div className="flex items-center gap-2">
                      <div className="flex -space-x-2">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-slate-200" />
                        ))}
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Enrolled Students</span>
                   </div>
                   <button className="text-blue-600 p-2 hover:bg-blue-50 rounded-xl transition-colors">
                      <ChevronRight className="w-5 h-5" />
                   </button>
                </div>
              </CardContent>
            </Card>
          )) : (
            <div className="col-span-full bg-slate-50/50 rounded-3xl p-12 text-center border-2 border-dashed border-slate-200">
              <Plus className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 font-medium text-lg">You haven't created any courses yet.</p>
              <p className="text-slate-400 text-sm mt-1 mb-8">Start by creating your first course to begin teaching.</p>
              <p className="text-slate-500 text-sm">Ask the administrator to assign a course to you.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
