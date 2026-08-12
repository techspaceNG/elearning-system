import { adminDb } from '@/lib/firebase/admin'
import { requireRole } from '@/lib/auth'
import { PortalSettingsForm } from '@/components/admin/PortalSettingsForm'
import { AcademicPeriodManager } from '@/components/admin/AcademicPeriodManager'

export const dynamic = 'force-dynamic'

export default async function SettingsPage() {
  await requireRole('admin')
  const settings = (await adminDb.collection('settings').doc('portal').get()).data()
  const [sessionsSnapshot, semestersSnapshot] = await Promise.all([adminDb.collection('academicSessions').get(), adminDb.collection('semesters').get()])
  const sessions = sessionsSnapshot.docs.map((doc) => ({ id: doc.id, name: String(doc.data().name || ''), isActive: doc.data().isActive !== false })).filter((item) => item.name)
  const semesters = semestersSnapshot.docs.map((doc) => ({ id: doc.id, name: String(doc.data().name || ''), sessionId: String(doc.data().sessionId || ''), isActive: doc.data().isActive !== false })).filter((item) => item.name && item.sessionId)
  return <div className="space-y-8"><section><p className="text-sm font-medium text-slate-500">Administration</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Settings</h1><p className="mt-2 text-slate-600">Maintain portal contact information and academic periods.</p></section><PortalSettingsForm initialPortalName={settings?.portalName || 'Directorate of Continuing Education'} initialSupportEmail={settings?.supportEmail || 'support@techspacen.com.ng'} initialLogoUrl={settings?.logoUrl || '/logo.png'} initialChatEnabled={settings?.chatEnabled !== false} /><AcademicPeriodManager sessions={sessions} semesters={semesters} /></div>
}
