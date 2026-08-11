import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { BookOpen, CheckSquare, FileText, PlusCircle } from "lucide-react"

const lecturerMenuItems: any[] = [
  { name: "My Courses", href: "/lecturer/dashboard", iconName: "BookOpen" },
  { name: "Manage Materials", href: "/lecturer/dashboard/materials", iconName: "FileText" },
  { name: "Manage Assignments", href: "/lecturer/dashboard/assignments", iconName: "CheckSquare" },
  { name: "Grade Submissions", href: "/lecturer/dashboard/grades", iconName: "PlusCircle" },
]

export default function LecturerLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardLayout items={lecturerMenuItems} role="lecturer">
      {children}
    </DashboardLayout>
  )
}
