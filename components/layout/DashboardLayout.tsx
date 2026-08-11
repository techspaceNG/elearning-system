import { Sidebar, SidebarItem } from "./Sidebar"

export function DashboardLayout({ children, items, role }: { children: React.ReactNode, items: SidebarItem[], role: string }) {
  return (
    <div className="flex min-h-screen bg-slate-50/50">
      <Sidebar items={items} role={role} />
      <main className="flex-1 lg:ml-64 min-w-0 transition-all duration-300">
        <div className="p-6 md:p-8 lg:p-10 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
