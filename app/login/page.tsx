'use client'

import { useState } from 'react'
import { auth } from '@/lib/firebase/client'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { createSession } from '@/app/auth/actions'
import Link from 'next/link'
import { Mail, Lock, LogIn, ChevronRight, GraduationCap, ShieldCheck, Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      const idToken = await userCredential.user.getIdToken()
      await createSession(idToken)
    } catch (err: any) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-white">
      {/* Left Pane: Hero Section */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-950 items-center justify-center p-12 overflow-hidden">
        <div className="relative z-10 max-w-xl text-center">
          <div className="inline-flex items-center justify-center p-4 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 mb-8 animate-in fade-in zoom-in duration-700">
            <GraduationCap className="w-12 h-12 text-blue-400" />
          </div>
          <h1 className="text-5xl font-black text-white tracking-tight leading-tight animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
            Welcome to <span className="text-blue-400">NOUN</span> E-Learning
          </h1>
          <p className="mt-6 text-xl text-blue-100/80 font-medium leading-relaxed animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
            Empowering your academic journey with a modern, seamless digital learning experience.
          </p>
          
          <div className="mt-12 grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
            <div className="p-4 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 text-left">
              <ShieldCheck className="w-5 h-5 text-blue-400 mb-2" />
              <p className="text-white font-bold text-sm">Secure Access</p>
              <p className="text-blue-200/60 text-xs mt-1">Enterprise-grade security for your data.</p>
            </div>
            <div className="p-4 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 text-left">
              <LogIn className="w-5 h-5 text-blue-400 mb-2" />
              <p className="text-white font-bold text-sm">Single Sign-On</p>
              <p className="text-blue-200/60 text-xs mt-1">Use your institutional credentials.</p>
            </div>
          </div>

          <div className="mt-12 p-4 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-400">
            <p className="text-blue-200/40 text-[10px] uppercase font-bold tracking-[0.2em] mb-1">Project Credits</p>
            <p className="text-white text-sm font-medium">
              Designed by <span className="text-blue-400 font-bold">Auwal Abdullahi Yusuf</span>
            </p>
            <p className="text-blue-200/60 text-xs mt-0.5">Matric No: NOU221138797</p>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 translate-x-1/4 translate-y-1/4 w-[600px] h-[600px] bg-indigo-500/20 rounded-full blur-[120px]" />
      </div>

      {/* Right Pane: Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 md:p-16 lg:p-24 bg-slate-50/30">
        <div className="w-full max-w-md animate-in fade-in slide-in-from-right-8 duration-700">
          <div className="lg:hidden text-center mb-10">
             <h1 className="text-3xl font-black text-blue-900 tracking-tighter">NOUN LMS</h1>
          </div>
          
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Sign In</h2>
            <p className="text-slate-500 font-medium mt-2 leading-relaxed">Please enter your details to access your portal.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2" htmlFor="email">
                <Mail className="w-3 h-3 text-blue-600" /> Email Address
              </label>
              <div className="relative group">
                <input 
                  id="email"
                  type="email" 
                  placeholder="you@noun.edu.ng" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)} 
                  className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-3.5 pl-11 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-slate-900 placeholder:text-slate-400 shadow-sm"
                  required 
                />
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2" htmlFor="password">
                <Lock className="w-3 h-3 text-blue-600" /> Password
              </label>
              <div className="relative group">
                <input 
                  id="password"
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-3.5 pl-11 pr-11 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-slate-900 placeholder:text-slate-400 shadow-sm"
                  required 
                />
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-500 transition-colors focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-medium border border-red-100 flex items-center gap-2 animate-in shake duration-500">
                <div className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                {error}
              </div>
            )}

            <button 
              disabled={loading} 
              className="group/btn w-full bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl px-4 py-4 font-bold transition-all shadow-lg shadow-blue-200 hover:shadow-blue-300 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:translate-y-0 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  Sign In
                  <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-10 text-center">
            <p className="text-slate-500 font-medium">
              Don't have an account?{' '}
              <Link href="/register" className="text-blue-600 hover:text-blue-700 font-bold decoration-2 underline-offset-4 hover:underline transition-all">
                Create one now
              </Link>
            </p>
          </div>
          <div className="mt-20 pt-8 border-t border-slate-100 flex flex-col items-center gap-4">
             <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.3em]">
               Powered by <span className="text-blue-600">TechspaceNG</span>
             </p>
          </div>
        </div>
      </div>
    </div>
  )
}
