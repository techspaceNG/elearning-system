'use client'

import { useState, useTransition } from 'react'
import { UserPlus } from 'lucide-react'
import { createLecturer } from '@/app/admin/dashboard/actions'

export function LecturerManager() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [isPending, startTransition] = useTransition()

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    startTransition(async () => {
      const result = await createLecturer({ fullName, email, password })
      if (result.error) setMessage(result.error)
      else {
        setMessage('Lecturer account created successfully.')
        setFullName('')
        setEmail('')
        setPassword('')
      }
    })
  }

  return <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    <div className="flex items-start gap-3"><div className="rounded-xl bg-slate-900 p-2.5 text-white"><UserPlus className="h-5 w-5" /></div><div><h2 className="font-semibold text-slate-950">Register a lecturer</h2><p className="mt-1 text-sm text-slate-500">Create an institutional account. The lecturer can sign in at the lecturer portal.</p></div></div>
    <form onSubmit={submit} className="mt-6 grid gap-4 md:grid-cols-3">
      <label className="block text-sm font-medium text-slate-700">Full name<input required value={fullName} onChange={(event) => setFullName(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-slate-500" /></label>
      <label className="block text-sm font-medium text-slate-700">Email address<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-slate-500" /></label>
      <label className="block text-sm font-medium text-slate-700">Temporary password<input required type="password" minLength={8} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-slate-500" /></label>
      <div className="md:col-span-3 flex flex-wrap items-center gap-3"><button disabled={isPending} className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-black disabled:opacity-60">{isPending ? 'Creating account…' : 'Create lecturer account'}</button>{message && <p role="status" className="text-sm text-slate-600">{message}</p>}</div>
    </form>
  </section>
}
