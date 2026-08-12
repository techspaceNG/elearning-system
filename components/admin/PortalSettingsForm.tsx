'use client'

import { useState, useTransition } from 'react'
import { savePortalSettings } from '@/app/admin/dashboard/actions'

export function PortalSettingsForm({ initialPortalName, initialSupportEmail, initialLogoUrl, initialChatEnabled = true }: { initialPortalName: string; initialSupportEmail: string; initialLogoUrl: string; initialChatEnabled?: boolean }) {
  const [portalName, setPortalName] = useState(initialPortalName)
  const [supportEmail, setSupportEmail] = useState(initialSupportEmail)
  const [logoUrl, setLogoUrl] = useState(initialLogoUrl)
  const [chatEnabled, setChatEnabled] = useState(initialChatEnabled)
  const [message, setMessage] = useState('')
  const [isPending, startTransition] = useTransition()
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage('')
    startTransition(async () => { const result = await savePortalSettings({ portalName, supportEmail, logoUrl, chatEnabled }); setMessage(result.error || 'Settings saved successfully.') })
  }
  return <form onSubmit={submit} className="max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    <label className="block text-sm font-medium text-slate-700">Portal name<input required value={portalName} onChange={(event) => setPortalName(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-slate-500" /></label>
    <label className="block text-sm font-medium text-slate-700">Support email<input required type="email" value={supportEmail} onChange={(event) => setSupportEmail(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-slate-500" /></label>
    <label className="block text-sm font-medium text-slate-700">System logo URL<input required value={logoUrl} onChange={(event) => setLogoUrl(event.target.value)} placeholder="/logo.png or https://…" className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-slate-500" /></label>
    <p className="text-sm leading-6 text-slate-500">Use a logo already hosted in the portal or an HTTPS image URL. The landing page updates after saving.</p>
    <label className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700">Student–lecturer chat<input type="checkbox" checked={chatEnabled} onChange={(event) => setChatEnabled(event.target.checked)} className="h-4 w-4 accent-[#0071e3]" /></label><p className="-mt-3 text-sm text-slate-500">Disabling chat prevents new messages while keeping existing conversations available.</p>
    <div className="flex items-center gap-3"><button disabled={isPending} className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-black disabled:opacity-60">{isPending ? 'Saving…' : 'Save settings'}</button>{message && <p role="status" className="text-sm text-slate-600">{message}</p>}</div>
  </form>
}
