import { Sidebar, SidebarItem } from "./Sidebar"
import { PortalFooter } from "@/components/PortalFooter"
import { IdleSessionGuard } from "@/components/IdleSessionGuard"

export function DashboardLayout({ children, items, role, header }: { children: React.ReactNode, items: SidebarItem[], role: string, header?: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#fbfbfd]">
      <IdleSessionGuard />
      <Sidebar items={items} role={role} />
      <main className="flex-1 lg:ml-64 min-w-0 transition-all duration-300">
        {header}
        <div className={`${header ? 'p-5 pt-8 md:p-8 lg:p-10' : 'p-16 pt-24 md:p-8 lg:p-10'} max-w-7xl mx-auto lg:pt-10`}>
          {children}
        </div>
        <PortalFooter />
      </main>
    </div>
  )
}
