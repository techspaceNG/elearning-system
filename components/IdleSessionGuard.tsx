'use client'

import { useEffect, useRef, useState } from 'react'

const IDLE_LIMIT_MS = 30 * 60 * 1000
const WARNING_MS = 2 * 60 * 1000

export function IdleSessionGuard() {
  const [showWarning, setShowWarning] = useState(false)
  const warningTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const logoutTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const clearTimers = () => {
      if (warningTimer.current) clearTimeout(warningTimer.current)
      if (logoutTimer.current) clearTimeout(logoutTimer.current)
    }
    const logout = async () => {
      try { await fetch('/auth/signout', { method: 'POST', credentials: 'same-origin' }) } finally { window.location.assign('/login?reason=inactive') }
    }
    const reset = () => {
      clearTimers()
      setShowWarning(false)
      warningTimer.current = setTimeout(() => setShowWarning(true), IDLE_LIMIT_MS - WARNING_MS)
      logoutTimer.current = setTimeout(logout, IDLE_LIMIT_MS)
    }
    const events: (keyof WindowEventMap)[] = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll']
    events.forEach((event) => window.addEventListener(event, reset, { passive: true }))
    reset()
    return () => { clearTimers(); events.forEach((event) => window.removeEventListener(event, reset)) }
  }, [])

  if (!showWarning) return null
  return <div role="status" aria-live="polite" className="fixed bottom-5 right-5 z-[70] max-w-sm rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 shadow-lg"><p className="font-semibold">Your session will expire soon</p><p className="mt-1 leading-5">Move, scroll, or press a key to continue working. You will be signed out after 30 minutes of inactivity.</p></div>
}
