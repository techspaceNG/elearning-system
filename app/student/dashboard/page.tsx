import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { adminAuth, adminDb } from "@/lib/firebase/admin"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { BookOpen, Clock, Calendar, GraduationCap, ChevronRight } from "lucide-react"

export const dynamic = 'force-dynamic'

export default async function StudentDashboard() {
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get('__session')?.value

  if (!sessionCookie) redirect('/login')

  let userEmail = ""
  try {
    const claims = await adminAuth.verifySessionCookie(sessionCookie, true)
    userEmail = claims.email || ""
  } catch (error) {
    redirect('/login')
  }

  // Fetch courses directly. In a fully robust system, an enrollment subcollection is needed, but this allows all.
  const coursesSnapshot = await adminDb.collection("courses").limit(4).get()
  const courses = coursesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Welcome Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white shadow-lg">
        <div className="relative z-10">
          <h1 className="text-3xl font-bold tracking-tight">Welcome back!</h1>
          <p className="mt-2 text-blue-100 font-medium">
            Logged in as <span className="text-white opacity-100">{userEmail}</span>
          </p>
          <div className="mt-6 flex gap-4">
             <div className="bg-white/10 backdrop-blur-md rounded-xl px-4 py-2 border border-white/10 text-sm font-medium">
               Spring Semester 2026
             </div>
          </div>
        </div>
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-64 h-64 bg-blue-400/20 rounded-full blur-3xl" />
        <GraduationCap className="absolute right-8 bottom-4 w-32 h-32 text-white/5 -rotate-12" />
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-none shadow-md hover:shadow-xl transition-all duration-300 group overflow-hidden">
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Enrolled Courses</p>
                <div className="text-4xl font-black text-blue-600 mt-1">{courses.length}</div>
              </div>
              <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                <BookOpen className="w-6 h-6" />
              </div>
            </div>
            <div className="absolute bottom-0 left-0 h-1 bg-blue-600 w-full opacity-0 group-hover:opacity-100 transition-opacity" />
          </CardContent>
        </Card>

        <Card className="border-none shadow-md hover:shadow-xl transition-all duration-300 group overflow-hidden">
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Pending Tasks</p>
                <div className="text-4xl font-black text-amber-500 mt-1">2</div>
              </div>
              <div className="p-3 bg-amber-50 text-amber-500 rounded-2xl group-hover:bg-amber-500 group-hover:text-white transition-colors duration-300">
                <Clock className="w-6 h-6" />
              </div>
            </div>
            <div className="absolute bottom-0 left-0 h-1 bg-amber-500 w-full opacity-0 group-hover:opacity-100 transition-opacity" />
          </CardContent>
        </Card>

        <Card className="border-none shadow-md hover:shadow-xl transition-all duration-300 group overflow-hidden">
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Next Deadline</p>
                <div className="text-xl font-bold text-slate-900 mt-1">Tomorrow</div>
              </div>
              <div className="p-3 bg-slate-50 text-slate-600 rounded-2xl group-hover:bg-slate-900 group-hover:text-white transition-colors duration-300">
                <Calendar className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Course Grid */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Recent Courses</h2>
          <button className="text-blue-600 hover:text-blue-700 font-semibold text-sm flex items-center gap-1 group">
            View all courses <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {courses.map((course: any) => (
            <Card key={course.id} className="border-none shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl font-bold group-hover:text-blue-600 transition-colors uppercase tracking-tight">{course.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 line-clamp-2 leading-relaxed text-sm">
                  {course.description || "No description available for this course. Start learning today!"}
                </p>
                <div className="mt-6 flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200" />
                    ))}
                    <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500">+12</div>
                  </div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Ongoing</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
