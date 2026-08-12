'use client'

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { BarChart3, KeyRound, LogOut, BookOpen, FileDown, FileText, CheckSquare, History, LayoutDashboard, Megaphone, PlusCircle, GraduationCap, Menu, X, Users, ShieldCheck, Landmark, Settings, MessageCircle } from "lucide-react"
import { cn } from "../../lib/utils"
import { useState } from "react"

export interface SidebarItem {
  name: string
  href: string
  iconName: "BarChart3" | "KeyRound" | "BookOpen" | "FileDown" | "FileText" | "CheckSquare" | "History" | "LayoutDashboard" | "Megaphone" | "PlusCircle" | "GraduationCap" | "Users" | "ShieldCheck" | "Landmark" | "Settings" | "MessageCircle"
}

const IconMap = {
  BarChart3,
  KeyRound,
  BookOpen,
  FileDown,
  History,
  FileText,
  CheckSquare,
  LayoutDashboard,
  Megaphone,
  PlusCircle,
  GraduationCap,
  Users,
  ShieldCheck,
  Landmark,
  Settings
  ,MessageCircle
}

export function Sidebar({ items, role }: { items: SidebarItem[], role: string }) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {/* Mobile Menu Toggle Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={isOpen}
        aria-controls="portal-navigation"
        className="lg:hidden fixed top-5 left-5 z-50 rounded-xl border border-slate-200 bg-white p-3 text-slate-900 shadow-sm"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Backdrop for Mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <div id="portal-navigation" className={cn(
        "w-72 bg-white text-slate-900 flex flex-col h-screen fixed left-0 top-0 border-r border-slate-200 z-50 transition-transform duration-300 lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <Image src="/logo.png" alt="Federal College of Education (Technical) Bichi logo" width={44} height={44} className="h-11 w-11 rounded-xl object-contain" />
          <div className="min-w-0"><h2 className="text-sm font-semibold leading-5 tracking-tight">Directorate of Continuing Education</h2><p className="text-xs text-slate-500">FCE(T) Bichi</p></div>
        </div>
        <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.16em] text-slate-400">{role} portal</p>
      </div>
      
      <nav className="flex-1 p-4 mt-2 space-y-1 overflow-y-auto">
        {items.map((item) => {
          const isActive = pathname === item.href
          const Icon = IconMap[item.iconName] || LayoutDashboard
          
          return (
            <Link 
              key={item.name} 
              href={item.href} 
              className={cn(
                "group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 relative text-sm",
                isActive 
                  ? "bg-slate-100 text-slate-950 font-semibold"
                  : "text-slate-500 hover:text-slate-950 hover:bg-slate-50"
              )}
            >
              {isActive && (
                <div className="absolute left-0 w-1 h-5 bg-[#0071e3] rounded-full" />
              )}
              <Icon className={cn(
                "w-5 h-5 transition-transform duration-200 group-hover:scale-110",
                isActive ? "text-[#0071e3]" : "text-slate-400 group-hover:text-slate-700"
              )} />
              <span className="tracking-tight">{item.name}</span>
            </Link>
          )
        })}
      </nav>
      
      <div className="p-4 border-t border-slate-100 mt-auto">
        <form action="/auth/signout" method="post">
          <button className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all duration-200 group">
            <LogOut className="w-5 h-5 text-slate-400 group-hover:text-red-500 transition-colors" />
            <span className="font-medium">Sign Out</span>
          </button>
        </form>
      </div>
      </div>
    </>
  )
}
