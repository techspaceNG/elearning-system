import { PasswordResetManager } from '@/components/admin/PasswordResetManager'
import { requireRole } from '@/lib/auth'
import { adminDb } from '@/lib/firebase/admin'

export const dynamic = 'force-dynamic'

export default async function PasswordResetsPage() {
  await requireRole('admin')
  const users = (await adminDb.collection('profiles').get()).docs.map((doc) => { const data = doc.data(); return { id: doc.id, name: String(data.fullName || data.email || 'Unnamed user'), registrationNumber: typeof data.registrationNumber === 'string' ? data.registrationNumber : undefined } }).sort((a, b) => a.name.localeCompare(b.name))
  return <div className="space-y-8"><section><p className="text-sm font-medium text-slate-500">Administration</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Password resets</h1><p className="mt-2 text-slate-600">Set a temporary password when a user cannot sign in.</p></section><PasswordResetManager users={users} /></div>
}
