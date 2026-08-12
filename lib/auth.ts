import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { adminAuth, adminDb } from '@/lib/firebase/admin'

export type PortalRole = 'student' | 'lecturer' | 'admin'
export const SESSION_IDLE_LIMIT_MS = 30 * 60 * 1000
const ACTIVITY_WRITE_INTERVAL_MS = 60 * 1000

export async function enforceSessionActivity(uid: string, profileData: Record<string, unknown> | undefined) {
  const lastActivity = profileData?.lastActivityAt
  const lastActivityTime = typeof lastActivity === 'string' ? new Date(lastActivity).getTime() : NaN
  if (!Number.isNaN(lastActivityTime) && Date.now() - lastActivityTime > SESSION_IDLE_LIMIT_MS) {
    throw new Error('Session expired due to inactivity')
  }
  // Authorisation still runs on every request. Only the non-critical activity
  // timestamp write is throttled to avoid slowing down navigation.
  if (Number.isNaN(lastActivityTime) || Date.now() - lastActivityTime >= ACTIVITY_WRITE_INTERVAL_MS) {
    await adminDb.collection('profiles').doc(uid).set({ lastActivityAt: new Date().toISOString() }, { merge: true })
  }
}

export async function requireRole(role: PortalRole) {
  const sessionCookie = (await cookies()).get('__session')?.value
  if (!sessionCookie) redirect('/login')

  let session: { uid: string; profile: Record<string, unknown> | undefined }
  try {
    const claims = await adminAuth.verifySessionCookie(sessionCookie, true)
    const profileSnapshot = await adminDb.collection('profiles').doc(claims.uid).get()
    const profile = profileSnapshot.data() as Record<string, unknown> | undefined
    if (profile?.isActive === false) throw new Error('Inactive account')
    await enforceSessionActivity(claims.uid, profile)
    session = { uid: claims.uid, profile }
  } catch {
    // The server is the source of truth for session validity. Clear the stale
    // browser cookie before redirecting so middleware cannot create a loop.
    redirect('/auth/expired')
  }
  const savedRole = session.profile?.role
  const destination = savedRole === 'lecturer' || savedRole === 'admin' ? savedRole : 'student'
  if (savedRole !== role) redirect(`/${destination}/dashboard`)
  return session
}
