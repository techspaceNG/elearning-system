'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { createSession } from '@/app/auth/actions'
import { getClientAuth } from '@/lib/firebase/client'

export default function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(event: React.FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const credential = await signInWithEmailAndPassword(getClientAuth(), email, password)
      await createSession(await credential.user.getIdToken())
    } catch (caught: unknown) {
      if (isNavigationSignal(caught)) return
      setError('Unable to sign in. Check your email and password, then try again.')
      setLoading(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#f5f5f7] p-5 sm:p-8">
      <section className="w-full max-w-md rounded-[2rem] border border-black/5 bg-white p-7 shadow-[0_24px_80px_rgba(15,23,42,0.10)] sm:p-10">
        <Link href="/" className="mb-10 flex items-center gap-3">
          <Image src="/logo.png" alt="Directorate of Continuing Education, Federal College of Education (Technical) Bichi logo" width={48} height={48} className="h-12 w-12 rounded-xl object-contain" priority />
          <span className="text-sm leading-5 text-[#1d1d1f]"><strong className="block font-semibold">Directorate of Continuing Education</strong><span className="text-[#6e6e73]">FCE(T) Bichi</span></span>
        </Link>

        <div className="mb-8"><span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"><ShieldCheck className="h-3.5 w-3.5" />Administrator access</span><h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-[#1d1d1f]">Admin sign in.</h1><p className="mt-2 text-[15px] leading-6 text-[#6e6e73]">Use an administrator account to manage the learning portal.</p></div>

        <form onSubmit={handleLogin} className="space-y-5">
          <label className="block text-sm font-medium text-[#3a3a3c]">Email address<div className="relative mt-2"><Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#86868b]" /><input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@example.com" required className="w-full rounded-xl border border-[#d2d2d7] py-3 pl-11 pr-4 outline-none transition focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/15" /></div></label>
          <label className="block text-sm font-medium text-[#3a3a3c]">Password<div className="relative mt-2"><Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#86868b]" /><input type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="••••••••" required className="w-full rounded-xl border border-[#d2d2d7] py-3 pl-11 pr-12 outline-none transition focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/15" /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-2 text-[#6e6e73] hover:bg-black/5">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div></label>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          <button disabled={loading} className="w-full rounded-full bg-[#1d1d1f] px-5 py-3.5 text-[15px] font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-60">{loading ? 'Signing in…' : 'Sign in to administration'}</button>
        </form>
        <p className="mt-8 text-center text-sm text-[#6e6e73]"><Link href="/login" className="font-medium text-[#0071e3] hover:underline">Student or lecturer sign in</Link></p>
      </section>
    </main>
  )
}

function isNavigationSignal(error: unknown) {
  const value = error as { digest?: unknown; message?: unknown } | null
  return typeof value?.digest === 'string' && value.digest.startsWith('NEXT_REDIRECT') || typeof value?.message === 'string' && value.message.includes('NEXT_REDIRECT')
}
