import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { BookOpen, CheckSquare, FileText, PlusCircle } from "lucide-react"
import { requireRole } from "@/lib/auth"
import { adminDb } from '@/lib/firebase/admin'
import { LecturerDashboardHeader } from '@/components/LecturerDashboardHeader'

const lecturerMenuItems: any[] = [
  { name: "My Courses", href: "/lecturer/dashboard", iconName: "BookOpen" },
  { name: "Enrolled Students", href: "/lecturer/dashboard/students", iconName: "Users" },
  { name: "Messages", href: "/lecturer/dashboard/messages", iconName: "MessageCircle" },
  { name: "Manage Materials", href: "/lecturer/dashboard/materials", iconName: "FileText" },
  { name: "Manage Assignments", href: "/lecturer/dashboard/assignments", iconName: "CheckSquare" },
  { name: "Announcements", href: "/lecturer/dashboard/announcements", iconName: "Megaphone" },
  { name: "Grade Submissions", href: "/lecturer/dashboard/grades", iconName: "PlusCircle" },
  { name: "Reports", href: "/lecturer/dashboard/reports", iconName: "FileDown" },
]

export default async function LecturerLayout({ children }: { children: React.ReactNode }) {
  const { uid } = await requireRole('lecturer')
  const notifications = (await adminDb.collection('notifications').where('recipientId', '==', uid).get()).docs.filter((doc) => !doc.data().expiresAt || new Date(String(doc.data().expiresAt)).getTime() > Date.now()).map((doc) => ({ id: doc.id, title: String(doc.data().title || 'Notification'), body: String(doc.data().body || '') })).slice(0, 12)
  return (
    <DashboardLayout items={lecturerMenuItems} role="lecturer" header={<LecturerDashboardHeader notifications={notifications} />}>
      {children}
    </DashboardLayout>
  )
}
