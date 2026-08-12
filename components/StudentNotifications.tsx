'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Bell, Check, LoaderCircle, Megaphone } from 'lucide-react'
import { useState, useTransition } from 'react'
import { markNotificationRead } from '@/app/student/dashboard/notifications/actions'
import type { StudentNotification } from '@/lib/notifications'

export function StudentNotifications({ initialNotifications, compact = false }: { initialNotifications: StudentNotification[]; compact?: boolean }) {
  const [notifications, setNotifications] = useState(initialNotifications)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const unreadCount = notifications.filter((notification) => !notification.isRead).length

  function markRead(notificationId: string) {
    startTransition(async () => {
      const notification = notifications.find((item) => item.id === notificationId)
      if (!notification) return
      const result = await markNotificationRead(notificationId, notification.source)
      if (result.success) setNotifications((current) => current.map((notification) => notification.id === notificationId ? { ...notification, isRead: true } : notification))
    })
  }

  function isAssignmentNotification(notification: StudentNotification) {
    return notification.type?.startsWith('assignment_') || /^assignment\b/i.test(notification.title)
  }

  function openAssignment(notification: StudentNotification) {
    if (!notification.isRead) markRead(notification.id)
    router.push('/student/dashboard/assignments')
  }

  if (!notifications.length) {
    return <p className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">You have no course notifications yet.</p>
  }

  return <section className="space-y-3" aria-label="Course notifications">
    {!compact && <div className="flex items-center justify-between"><p className="text-sm text-slate-500">{unreadCount ? `${unreadCount} unread` : 'You are all caught up'}</p></div>}
    {notifications.map((notification) => (
      <article key={notification.id} role={isAssignmentNotification(notification) ? 'link' : undefined} tabIndex={isAssignmentNotification(notification) ? 0 : undefined} onClick={isAssignmentNotification(notification) ? () => openAssignment(notification) : undefined} onKeyDown={isAssignmentNotification(notification) ? (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openAssignment(notification) } } : undefined} className={`rounded-2xl border bg-white p-5 transition ${notification.isRead ? 'border-slate-200' : 'border-blue-200 shadow-sm'} ${isAssignmentNotification(notification) ? 'cursor-pointer hover:border-[#0071e3] hover:shadow-md focus:outline-none focus:ring-4 focus:ring-[#0071e3]/10' : ''}`}>
        <div className="flex gap-3">
          <span className={`mt-0.5 rounded-xl p-2 ${notification.isRead ? 'bg-slate-100 text-slate-500' : 'bg-blue-50 text-[#0071e3]'}`}><Megaphone className="h-4 w-4" /></span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2"><h2 className="font-semibold text-slate-950">{notification.title}</h2>{!notification.isRead && <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">New</span>}</div>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{notification.body}</p>
            <div className="mt-4 flex items-center gap-3">
              {!notification.isRead && <button type="button" disabled={isPending} onClick={(event) => { event.stopPropagation(); markRead(notification.id) }} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-slate-950 disabled:opacity-50">{isPending ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Mark as read</button>}
              {notification.createdAt && <time className="text-xs text-slate-400" dateTime={notification.createdAt}>{formatNotificationDate(notification.createdAt)}</time>}
            </div>
          </div>
        </div>
      </article>
    ))}
    {compact && <Link href="/student/dashboard/notifications" className="inline-flex items-center gap-2 text-sm font-medium text-[#0071e3] hover:text-blue-800"><Bell className="h-4 w-4" /> View all notifications</Link>}
  </section>
}

function formatNotificationDate(value: string) {
  // A fixed locale and time zone keep server-rendered and Android/browser
  // hydration output identical, regardless of the visitor's locale.
  return new Intl.DateTimeFormat('en-GB', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(value))
}
