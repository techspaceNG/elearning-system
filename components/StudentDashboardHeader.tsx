'use client'

import { Bell, ChevronDown, UserCircle2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { StudentNotifications } from '@/components/StudentNotifications'
import type { StudentNotification } from '@/lib/notifications'

export function StudentDashboardHeader({ fullName, registrationNumber, notifications }: { fullName: string; registrationNumber?: string; notifications: StudentNotification[] }) {
  const [open, setOpen] = useState(() => notifications.some((notification) => !notification.isRead))
  const unread = notifications.filter((notification) => !notification.isRead).length
  useEffect(() => {
    if (!open) return
    const timeout = window.setTimeout(() => setOpen(false), 12000)
    return () => window.clearTimeout(timeout)
  }, [open])
  return <header className="sticky top-0 z-30 flex h-20 items-center justify-end gap-3 border-b border-slate-100 bg-[#fbfbfd]/90 px-5 backdrop-blur md:px-8 lg:px-10"><div className="relative"><button type="button" aria-label="Open notifications" aria-expanded={open} onClick={() => setOpen((value) => !value)} className="relative rounded-full border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm transition hover:border-blue-200 hover:text-[#0071e3]"><Bell className="h-5 w-5" />{unread > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#0071e3] px-1 text-[10px] font-bold text-white">{unread > 9 ? '9+' : unread}</span>}</button>{open && <div className="absolute right-0 top-12 w-[min(28rem,calc(100vw-2.5rem))] rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl"><div className="mb-3 flex items-center justify-between"><div><p className="font-semibold text-slate-950">Notifications</p><p className="text-xs text-slate-500">Closes automatically shortly.</p></div><button type="button" aria-label="Close notifications" onClick={() => setOpen(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X className="h-4 w-4" /></button></div><div className="max-h-[60vh] overflow-y-auto pr-1"><StudentNotifications initialNotifications={notifications} compact /></div></div>}</div><button type="button" aria-label="Open profile" className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1.5 pl-2 pr-3 text-left shadow-sm transition hover:border-slate-300"><UserCircle2 className="h-7 w-7 text-slate-400" /><span className="hidden max-w-40 truncate text-sm font-medium text-slate-800 sm:block"><span className="block truncate">{fullName}</span>{registrationNumber && <span className="block truncate text-xs font-normal text-slate-500">{registrationNumber}</span>}</span><ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" /></button></header>
}
