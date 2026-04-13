import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { BookOpen, CheckSquare, FileText } from "lucide-react"

const studentMenuItems: any[] = [
  { name: "My Courses", href: "/student/dashboard", iconName: "BookOpen" },
  { name: "Materials", href: "/student/dashboard/materials", iconName: "FileText" },
  { name: "Assignments", href: "/student/dashboard/assignments", iconName: "CheckSquare" },
]

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardLayout items={studentMenuItems} role="student">
      {children}
    </DashboardLayout>
  )
}
