'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, Eye, EyeOff, Hash, Lock } from 'lucide-react'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { createSession } from '@/app/auth/actions'
import { getClientAuth } from '@/lib/firebase/client'
import { loginAuthEmail } from '@/lib/student-registration'

const portalName = 'Directorate of Continuing Education'
const collegeName = 'Federal College of Education (Technical), Bichi'

export default function LoginPage() {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const userCredential = await signInWithEmailAndPassword(getClientAuth(), loginAuthEmail(identifier), password)
      await createSession(await userCredential.user.getIdToken())
    } catch (caught: unknown) {
      if (isNavigationSignal(caught)) return
      setError('Unable to sign in. Check your registration number and password, then try again.')
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f5f7] px-5 py-5 sm:px-8 sm:py-8">
      <div className="mx-auto flex min-h-[calc(100vh-2.5rem)] max-w-6xl overflow-hidden rounded-[2rem] border border-black/5 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.10)] sm:min-h-[calc(100vh-4rem)]">
        <section className="relative hidden w-[48%] flex-col justify-between overflow-hidden bg-[#071a3a] p-12 text-white lg:flex">
          <div className="absolute -left-32 -top-24 h-96 w-96 rounded-full bg-[#3b82f6]/30 blur-3xl" />
          <div className="absolute -bottom-48 -right-24 h-[32rem] w-[32rem] rounded-full bg-cyan-300/15 blur-3xl" />
          <div className="relative">
            <Brand light />
            <div className="mt-24 max-w-lg">
              <p className="text-sm font-medium tracking-wide text-blue-200">YOUR LEARNING SPACE</p>
              <h1 className="mt-5 text-5xl font-semibold leading-[1.08] tracking-[-0.045em]">Learn with purpose. Progress with confidence.</h1>
              <p className="mt-6 max-w-md text-lg leading-8 text-slate-300">Access your courses, learning materials, assignments and academic updates in one focused place.</p>
            </div>
          </div>
          <p className="relative text-sm text-slate-300">Secure access for students, lecturers and administrators.</p>
        </section>

        <section className="flex w-full items-center justify-center px-6 py-12 sm:px-12 lg:w-[52%] lg:px-16">
          <div className="w-full max-w-[25rem]">
            <div className="flex items-center justify-between lg:block"><div className="lg:hidden"><Brand /></div><Link href="/" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-[#0071e3] transition hover:bg-[#e8f3ff] lg:absolute lg:right-8 lg:top-8"><ArrowLeft className="h-4 w-4" />Back to home</Link></div>
            <div className="mb-9 mt-12 lg:mt-0">
              <p className="text-sm font-medium text-blue-700">Welcome back</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.035em] text-[#1d1d1f]">Sign in to your portal.</h2>
              <p className="mt-3 text-[15px] leading-6 text-[#6e6e73]">Use your institutional account to continue.</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <Field label="Registration number" icon={<Hash className="h-4 w-4" />}>
                <input id="registrationNumber" type="text" autoComplete="username" placeholder="e.g. FCE/B/2026/001" value={identifier} onChange={(event) => setIdentifier(event.target.value.toUpperCase())} required className="field-input" />
              </Field>
              <Field label="Password" icon={<Lock className="h-4 w-4" />}>
                <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="••••••••" value={password} onChange={(event) => setPassword(event.target.value)} required className="field-input pr-12" />
                <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-2 text-[#6e6e73] transition hover:bg-black/5 hover:text-[#1d1d1f]">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </Field>
              {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
              <button disabled={loading} className="w-full rounded-full bg-[#0071e3] px-5 py-3.5 text-[15px] font-medium text-white transition hover:bg-[#0077ed] disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>
            <p className="mt-7 text-center text-sm text-[#6e6e73]">New to the portal? <Link href="/register" className="font-medium text-[#0071e3] hover:underline">Create an account</Link></p>
            <p className="mt-3 text-center text-sm text-[#6e6e73]"><Link href="/lecturer" className="font-medium text-[#0071e3] hover:underline">Lecturer sign in</Link></p>
            <Footer />
          </div>
        </section>
      </div>
      <style jsx>{`.field-input{width:100%;border:1px solid #d2d2d7;border-radius:12px;background:#fff;padding:12px 14px;color:#1d1d1f;outline:none;transition:border-color .2s,box-shadow .2s}.field-input::placeholder{color:#86868b}.field-input:focus{border-color:#0071e3;box-shadow:0 0 0 4px rgba(0,113,227,.14)}`}</style>
    </main>
  )
}

function Brand({ light = false }: { light?: boolean }) {
  return <div className="flex items-center gap-3"><Image src="/logo.png" alt="Directorate of Continuing Education, Federal College of Education (Technical) Bichi logo" width={48} height={48} className="h-12 w-12 rounded-xl object-contain" priority /><div><p className={`text-sm font-semibold leading-5 ${light ? 'text-white' : 'text-[#1d1d1f]'}`}>{portalName}</p><p className={`text-xs leading-5 ${light ? 'text-slate-300' : 'text-[#6e6e73]'}`}>{collegeName}</p></div></div>
}

function Field({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return <label className="block"><span className="mb-2 flex items-center gap-2 text-sm font-medium text-[#3a3a3c]">{icon}{label}</span><span className="relative block">{children}</span></label>
}

function Footer() {
  return <footer className="mt-12 border-t border-[#e8e8ed] pt-6 text-center text-xs leading-5 text-[#86868b]">Powered by <a className="text-[#0071e3] hover:underline" href="https://techspacen.com.ng">techspacen.com.ng</a><span className="mx-1.5">·</span><a className="text-[#0071e3] hover:underline" href="mailto:support@techspacen.com.ng">Support</a></footer>
}

function isNavigationSignal(error: unknown) {
  const value = error as { digest?: unknown; message?: unknown } | null
  return typeof value?.digest === 'string' && value.digest.startsWith('NEXT_REDIRECT') || typeof value?.message === 'string' && value.message.includes('NEXT_REDIRECT')
}
