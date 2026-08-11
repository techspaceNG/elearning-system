import { History } from 'lucide-react'
import { requireRole } from '@/lib/auth'
import { adminDb } from '@/lib/firebase/admin'

export const dynamic = 'force-dynamic'

export default async function AuditLogsPage() {
  await requireRole('admin')
  const logs = (await adminDb.collection('auditLogs').orderBy('createdAt', 'desc').limit(100).get()).docs.map((doc) => ({ id: doc.id, ...doc.data() as { action?: string; targetType?: string; targetId?: string; actorId?: string; createdAt?: string; details?: Record<string, unknown> } }))
  return <div className="space-y-8"><section><p className="text-sm font-medium text-slate-500">Administration</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Audit log</h1><p className="mt-2 text-slate-600">Recent administrator actions across the portal.</p></section><div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">{logs.map((log) => <article key={log.id} className="flex gap-4 border-b border-slate-100 p-5 last:border-0"><History className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" /><div className="min-w-0"><p className="font-medium text-slate-950">{String(log.action || 'action').replaceAll('_', ' ')}</p><p className="mt-1 text-sm text-slate-500">{log.targetType} · {log.targetId}</p><p className="mt-1 text-xs text-slate-400">{log.createdAt || 'Unknown time'} · by {log.actorId || 'Unknown user'}</p></div></article>)}{!logs.length && <p className="p-8 text-center text-sm text-slate-500">No administrator actions have been recorded yet.</p>}</div></div>
}
