import { Sidebar, SidebarItem } from "./Sidebar"

export function DashboardLayout({ children, items, role }: { children: React.ReactNode, items: SidebarItem[], role: string }) {
  return (
    <div className="flex min-h-screen bg-slate-50/50">
      <Sidebar items={items} role={role} />
      <main className="flex-1 p-10 ml-64 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
