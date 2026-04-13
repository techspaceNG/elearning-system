'use client'

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LogOut, BookOpen, FileText, CheckSquare, LayoutDashboard, PlusCircle, GraduationCap } from "lucide-react"
import { cn } from "@/lib/utils"

export interface SidebarItem {
  name: string
  href: string
  iconName: "BookOpen" | "FileText" | "CheckSquare" | "LayoutDashboard" | "PlusCircle" | "GraduationCap"
}

const IconMap = {
  BookOpen,
  FileText,
  CheckSquare,
  LayoutDashboard,
  PlusCircle,
  GraduationCap
}

export function Sidebar({ items, role }: { items: SidebarItem[], role: string }) {
  const pathname = usePathname()

  return (
    <div className="w-64 bg-gradient-to-b from-blue-950 via-blue-900 to-indigo-950 text-white flex flex-col h-screen fixed left-0 top-0 shadow-xl z-20">
      <div className="p-8 border-b border-white/10">
        <h2 className="text-2xl font-black tracking-tighter text-white">
          <span className="text-blue-400">NOUN</span> LMS
        </h2>
        <div className="mt-1 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          <p className="text-white/60 text-xs font-semibold uppercase tracking-widest">{role} session</p>
        </div>
      </div>
      
      <nav className="flex-1 p-4 mt-4 space-y-1.5 overflow-y-auto">
        {items.map((item) => {
          const isActive = pathname === item.href
          const Icon = IconMap[item.iconName] || LayoutDashboard
          
          return (
            <Link 
              key={item.name} 
              href={item.href} 
              className={cn(
                "group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 relative",
                isActive 
                  ? "bg-white/10 text-white font-semibold shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]" 
                  : "text-white/60 hover:text-white hover:bg-white/5"
              )}
            >
              {isActive && (
                <div className="absolute left-0 w-1 h-6 bg-blue-400 rounded-full shadow-[0_0_10px_rgba(96,165,250,0.8)]" />
              )}
              <Icon className={cn(
                "w-5 h-5 transition-transform duration-200 group-hover:scale-110",
                isActive ? "text-blue-400" : "text-white/40 group-hover:text-white/70"
              )} />
              <span className="tracking-tight">{item.name}</span>
            </Link>
          )
        })}
      </nav>
      
      <div className="p-4 border-t border-white/10 mt-auto">
        <form action="/auth/signout" method="post">
          <button className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-white/60 hover:text-white hover:bg-red-500/10 transition-all duration-200 group">
            <LogOut className="w-5 h-5 text-white/40 group-hover:text-red-400 transition-colors" />
            <span className="font-medium">Sign Out</span>
          </button>
        </form>
      </div>
    </div>
  )
}
