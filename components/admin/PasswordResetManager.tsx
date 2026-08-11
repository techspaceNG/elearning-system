'use client'

import { useState, useTransition } from 'react'
import { KeyRound } from 'lucide-react'
import { resetUserPassword } from '@/app/admin/dashboard/actions'

type User = { id: string; name: string; registrationNumber?: string }

export function PasswordResetManager({ users }: { users: User[] }) {
  const [userId, setUserId] = useState('')
  const [query, setQuery] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [isPending, startTransition] = useTransition()
  const matches = users.filter((user) => `${user.name} ${user.registrationNumber || ''}`.toLowerCase().includes(query.toLowerCase().trim()))
  function submit(event: React.FormEvent) { event.preventDefault(); setMessage(''); if (password !== confirmPassword) { setMessage('The passwords do not match.'); return } startTransition(async () => { const result = await resetUserPassword(userId, password); setMessage(result.error || 'Temporary password set. Share it securely with the user.'); if (result.success) { setPassword(''); setConfirmPassword('') } }) }
  return <form onSubmit={submit} className="max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex gap-3"><span className="rounded-xl bg-slate-100 p-2.5"><KeyRound className="h-5 w-5" /></span><div><h2 className="font-semibold text-slate-950">Set a temporary password</h2><p className="text-sm leading-6 text-slate-500">Find the person first, then share the new password through a secure channel.</p></div></div><div className="mt-5 space-y-3"><label className="block text-sm font-medium text-slate-700">Search user<input value={query} onChange={(e) => { setQuery(e.target.value); setUserId('') }} placeholder="Name or registration number" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" /></label>{query && <div className="max-h-48 overflow-y-auto rounded-xl border border-slate-200">{matches.map((user) => <button type="button" key={user.id} onClick={() => { setUserId(user.id); setQuery(`${user.name}${user.registrationNumber ? ` — ${user.registrationNumber}` : ''}`) }} className={`block w-full px-3 py-2.5 text-left text-sm hover:bg-slate-50 ${userId === user.id ? 'bg-blue-50' : ''}`}>{user.name}{user.registrationNumber ? ` — ${user.registrationNumber}` : ''}</button>)}{!matches.length && <p className="px-3 py-2.5 text-sm text-slate-500">No matching user.</p>}</div>}<input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required placeholder="Temporary password" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /><input type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} minLength={8} required placeholder="Confirm temporary password" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /><button disabled={isPending || !userId} className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50">{isPending ? 'Saving…' : 'Set temporary password'}</button>{message && <p role="status" className="text-sm text-slate-600">{message}</p>}</div></form>
}
