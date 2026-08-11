import { adminDb } from '@/lib/firebase/admin'

export async function recordAudit(actorId: string, action: string, targetType: string, targetId: string, details: Record<string, unknown> = {}) {
  try {
    await adminDb.collection('auditLogs').add({ actorId, action, targetType, targetId, details, createdAt: new Date().toISOString() })
  } catch (error) {
    console.error('Unable to record audit event', error)
  }
}
