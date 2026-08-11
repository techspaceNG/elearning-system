import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { BookOpen, CheckSquare, FileText, PlusCircle } from "lucide-react"
import { requireRole } from "@/lib/auth"

const lecturerMenuItems: any[] = [
  { name: "My Courses", href: "/lecturer/dashboard", iconName: "BookOpen" },
  { name: "Enrolled Students", href: "/lecturer/dashboard/students", iconName: "Users" },
  { name: "Manage Materials", href: "/lecturer/dashboard/materials", iconName: "FileText" },
  { name: "Manage Assignments", href: "/lecturer/dashboard/assignments", iconName: "CheckSquare" },
  { name: "Announcements", href: "/lecturer/dashboard/announcements", iconName: "Megaphone" },
  { name: "Grade Submissions", href: "/lecturer/dashboard/grades", iconName: "PlusCircle" },
  { name: "Reports", href: "/lecturer/dashboard/reports", iconName: "FileDown" },
]

export default async function LecturerLayout({ children }: { children: React.ReactNode }) {
  await requireRole('lecturer')
  return (
    <DashboardLayout items={lecturerMenuItems} role="lecturer">
      {children}
    </DashboardLayout>
  )
}
