'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { Building2, Eye, EyeOff, Hash, Lock, Mail, User, UserRound } from 'lucide-react'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { createSession } from '@/app/auth/actions'
import { getClientAuth } from '@/lib/firebase/client'
import { registrationAuthEmail } from '@/lib/student-registration'
import { getRegistrationAcademicStructure, type RegistrationDepartment, type RegistrationSchool } from './actions'

const portalName = 'Directorate of Continuing Education'
const collegeName = 'Federal College of Education (Technical), Bichi'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [registrationNumber, setRegistrationNumber] = useState('')
  const [gender, setGender] = useState('')
  const [schoolId, setSchoolId] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [schools, setSchools] = useState<RegistrationSchool[]>([])
  const [departments, setDepartments] = useState<RegistrationDepartment[]>([])
  const [academicError, setAcademicError] = useState('')
  const [level, setLevel] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const availableDepartments = useMemo(() => departments.filter((item) => item.schoolId === schoolId), [departments, schoolId])

  useEffect(() => {
    getRegistrationAcademicStructure().then((result) => {
      setSchools(result.schools)
      setDepartments(result.departments)
      setAcademicError(result.error || '')
    })
  }, [])

  const handleRegister = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const credential = await createUserWithEmailAndPassword(getClientAuth(), registrationAuthEmail(registrationNumber), password)
      const result = await createSession(await credential.user.getIdToken(), { fullName, email, registrationNumber, gender, schoolId, departmentId, level })
      if (result?.error) {
        await credential.user.delete()
        setError(result.error)
        setLoading(false)
      }
    } catch (err: unknown) {
      if (isNavigationSignal(err)) return
      setError(getRegistrationErrorMessage(err))
      setLoading(false)
    }
  }

  return <main className="min-h-screen bg-[#f5f5f7] px-5 py-5 sm:px-8 sm:py-8"><div className="mx-auto flex min-h-[calc(100vh-2.5rem)] max-w-6xl overflow-hidden rounded-[2rem] border border-black/5 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.10)] sm:min-h-[calc(100vh-4rem)]">
    <section className="relative hidden w-[48%] flex-col justify-between overflow-hidden bg-[#071a3a] p-12 text-white lg:flex"><div className="absolute -right-32 top-12 h-96 w-96 rounded-full bg-[#3b82f6]/30 blur-3xl" /><div className="absolute -bottom-48 -left-24 h-[32rem] w-[32rem] rounded-full bg-cyan-300/15 blur-3xl" /><div className="relative"><Brand light /><div className="mt-24 max-w-lg"><p className="text-sm font-medium tracking-wide text-blue-200">BEGIN YOUR JOURNEY</p><h1 className="mt-5 text-5xl font-semibold leading-[1.08] tracking-[-0.045em]">One account. A world of learning.</h1><p className="mt-6 max-w-md text-lg leading-8 text-slate-300">Create your student account to access courses and stay connected with your learning community.</p></div></div><p className="relative text-sm text-slate-300">Registration creates a student account.</p></section>
    <section className="flex w-full items-center justify-center px-6 py-12 sm:px-12 lg:w-[52%] lg:px-16"><div className="w-full max-w-[25rem]"><div className="lg:hidden"><Brand /></div><div className="mb-8 mt-12 lg:mt-0"><p className="text-sm font-medium text-blue-700">Get started</p><h2 className="mt-2 text-3xl font-semibold tracking-[-0.035em] text-[#1d1d1f]">Create your account.</h2><p className="mt-3 text-[15px] leading-6 text-[#6e6e73]">Your account will be set up as a student account.</p></div>
      <form onSubmit={handleRegister} className="space-y-4">
        <Field label="Registration number" icon={<Hash className="h-4 w-4" />}><input id="registrationNumber" type="text" autoComplete="username" placeholder="e.g. FCE/B/2026/001" value={registrationNumber} onChange={(event) => setRegistrationNumber(event.target.value.toUpperCase())} required className="field-input" /></Field>
        <Field label="Full name" icon={<User className="h-4 w-4" />}><input id="fullName" type="text" autoComplete="name" placeholder="Your full name" value={fullName} onChange={(event) => setFullName(event.target.value)} required className="field-input" /></Field>
        <Field label="Gender" icon={<UserRound className="h-4 w-4" />}><select id="gender" autoComplete="sex" value={gender} onChange={(event) => setGender(event.target.value)} required className="field-input"><option value="">Select gender</option><option value="male">Male</option><option value="female">Female</option><option value="prefer-not-to-say">Prefer not to say</option></select></Field>
        <Field label="School" icon={<Building2 className="h-4 w-4" />}><select id="school" value={schoolId} onChange={(event) => { setSchoolId(event.target.value); setDepartmentId('') }} disabled={!schools.length} required className="field-input disabled:cursor-not-allowed disabled:bg-[#f5f5f7]"><option value="">{schools.length ? 'Select school' : 'Loading schools…'}</option>{schools.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field>
        <Field label="Department" icon={<Building2 className="h-4 w-4" />}><select id="department" value={departmentId} onChange={(event) => setDepartmentId(event.target.value)} disabled={!schoolId} required className="field-input disabled:cursor-not-allowed disabled:bg-[#f5f5f7]"><option value="">{schoolId ? 'Select department' : 'Choose a school first'}</option>{availableDepartments.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field>
        {academicError && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{academicError}</p>}
        <Field label="Level" icon={<Hash className="h-4 w-4" />}><select id="level" value={level} onChange={(event) => setLevel(event.target.value)} required className="field-input"><option value="">Select level</option>{['100', '200', '300', '400'].map((item) => <option key={item} value={item}>{item} Level</option>)}</select></Field>
        <Field label="Email address (optional)" icon={<Mail className="h-4 w-4" />}><input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} className="field-input" /></Field>
        <Field label="Password" icon={<Lock className="h-4 w-4" />}><input id="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="••••••••" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} className="field-input pr-12" /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-2 text-[#6e6e73] transition hover:bg-black/5 hover:text-[#1d1d1f]">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></Field>
        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <button disabled={loading} className="mt-2 w-full rounded-full bg-[#0071e3] px-5 py-3.5 text-[15px] font-medium text-white transition hover:bg-[#0077ed] disabled:cursor-not-allowed disabled:opacity-60">{loading ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p className="mt-7 text-center text-sm text-[#6e6e73]">Already have an account? <Link href="/login" className="font-medium text-[#0071e3] hover:underline">Sign in</Link></p><Footer /></div></section>
  </div><style jsx>{`.field-input{width:100%;border:1px solid #d2d2d7;border-radius:12px;background:#fff;padding:12px 14px;color:#1d1d1f;outline:none;transition:border-color .2s,box-shadow .2s}.field-input::placeholder{color:#86868b}.field-input:focus{border-color:#0071e3;box-shadow:0 0 0 4px rgba(0,113,227,.14)}`}</style></main>
}

function isNavigationSignal(error: unknown) {
  const value = error as { digest?: unknown; message?: unknown } | null
  return (typeof value?.digest === 'string' && value.digest.startsWith('NEXT_REDIRECT')) || (typeof value?.message === 'string' && value.message.includes('NEXT_REDIRECT'))
}

function getRegistrationErrorMessage(error: unknown) {
  const code = typeof error === 'object' && error && 'code' in error ? String(error.code) : ''
  if (code === 'auth/email-already-in-use') return 'An account already exists for this registration number. Please sign in instead.'
  if (code === 'auth/weak-password') return 'Choose a password with at least six characters.'
  if (code === 'auth/network-request-failed') return 'We could not reach the service. Check your internet connection and try again.'
  if (code === 'auth/too-many-requests') return 'Too many attempts were made. Please wait a moment and try again.'
  return 'Unable to create your account. Please review the form and try again.'
}

function Brand({ light = false }: { light?: boolean }) { return <div className="flex items-center gap-3"><Image src="/logo.png" alt="Directorate of Continuing Education, Federal College of Education (Technical) Bichi logo" width={48} height={48} className="h-12 w-12 rounded-xl object-contain" priority /><div><p className={`text-sm font-semibold leading-5 ${light ? 'text-white' : 'text-[#1d1d1f]'}`}>{portalName}</p><p className={`text-xs leading-5 ${light ? 'text-slate-300' : 'text-[#6e6e73]'}`}>{collegeName}</p></div></div> }
function Field({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) { return <label className="block"><span className="mb-2 flex items-center gap-2 text-sm font-medium text-[#3a3a3c]">{icon}{label}</span><span className="relative block">{children}</span></label> }
function Footer() { return <footer className="mt-12 border-t border-[#e8e8ed] pt-6 text-center text-xs leading-5 text-[#86868b]">Powered by <a className="text-[#0071e3] hover:underline" href="https://techspacen.com.ng">techspacen.com.ng</a><span className="mx-1.5">·</span><a className="text-[#0071e3] hover:underline" href="mailto:support@techspacen.com.ng">Support</a></footer> }
