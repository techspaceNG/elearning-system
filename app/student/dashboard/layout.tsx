import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { BookOpen, CheckSquare, FileText } from "lucide-react"
import { requireRole } from "@/lib/auth"
import { getEnrolledCourseIds } from '@/lib/enrollments'
import { getStudentNotifications } from '@/lib/notifications'
import { StudentDashboardHeader } from '@/components/StudentDashboardHeader'

const studentMenuItems: any[] = [
  { name: "My Courses", href: "/student/dashboard", iconName: "BookOpen" },
  { name: "Materials", href: "/student/dashboard/materials", iconName: "FileText" },
  { name: "Assignments", href: "/student/dashboard/assignments", iconName: "CheckSquare" },
  { name: "Messages", href: "/student/dashboard/messages", iconName: "MessageCircle" },
]

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const { uid, profile } = await requireRole('student')
  const courseIds = await getEnrolledCourseIds(uid)
  const notifications = await getStudentNotifications(uid, courseIds, 12)
  return (
    <DashboardLayout items={studentMenuItems} role="student" header={<StudentDashboardHeader fullName={String(profile?.fullName || 'Student')} registrationNumber={String(profile?.registrationNumber || '')} notifications={notifications} />}>
      {children}
    </DashboardLayout>
  )
}
