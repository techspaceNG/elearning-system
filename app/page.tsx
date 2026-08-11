import Link from "next/link"
import { ArrowRight, BookOpen, Check, GraduationCap, ShieldCheck } from "lucide-react"
import { PortalFooter } from "@/components/PortalFooter"
import { adminDb } from "@/lib/firebase/admin"

const benefits = [
  "Course materials in one focused space",
  "Simple assignment submission and feedback",
  "Dedicated access for students and lecturers",
]

export const dynamic = 'force-dynamic'

export default async function Home() {
  const [announcementSnapshot, settingsSnapshot] = await Promise.all([adminDb.collection('portalAnnouncements').where('published', '==', true).get(), adminDb.collection('settings').doc('portal').get()])
  const logoSrc = typeof settingsSnapshot.data()?.logoUrl === 'string' ? settingsSnapshot.data()!.logoUrl : '/logo.png'
  const announcements = announcementSnapshot.docs
    .map((doc) => ({ id: doc.id, title: String(doc.data().title || ''), body: String(doc.data().body || ''), priority: doc.data().priority === 'high' ? 'high' : 'normal' as const }))
    .filter((item) => item.title && item.body)
    .sort((first, second) => Number(second.priority === 'high') - Number(first.priority === 'high'))
  return (
    <main className="min-h-screen overflow-hidden bg-[#fbfbfd] text-[#1d1d1f]">
      <header className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
        <Link href="/" className="flex min-w-0 items-center gap-3" aria-label="Directorate of Continuing Education home">
          <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-sm">
            <img src={logoSrc} alt="Federal College of Education (Technical) Bichi crest" className="h-10 w-10 object-contain" />
          </span>
          <span className="min-w-0 text-sm leading-tight tracking-tight">
            <span className="block truncate font-semibold">Directorate of Continuing Education</span>
            <span className="block truncate text-[#6e6e73]">Federal College of Education (Technical), Bichi</span>
          </span>
        </Link>
        <nav className="flex shrink-0 items-center gap-1" aria-label="Portal navigation">
          <Link href="/login" className="rounded-full px-4 py-2 text-sm font-medium transition hover:bg-black/[0.05]">Sign in</Link>
          <Link href="/register" className="rounded-full bg-[#0071e3] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#0077ed]">Register</Link>
        </nav>
      </header>

      <section className="relative mx-auto max-w-7xl px-5 pb-14 pt-10 text-center sm:px-8 sm:pb-20 sm:pt-16 lg:px-10 lg:pt-24">
        <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[32rem] w-[44rem] max-w-[120vw] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,_rgba(191,219,254,.68),_rgba(251,251,253,0)_66%)] blur-2xl" />
        <div className="mx-auto flex max-w-3xl flex-col items-center">
          <div className="mb-7 grid h-24 w-24 place-items-center rounded-[1.8rem] border border-black/[0.06] bg-white p-2 shadow-[0_12px_32px_rgba(0,0,0,.08)] sm:h-28 sm:w-28">
            <img src={logoSrc} alt="Federal College of Education (Technical) Bichi crest" className="h-full w-full object-contain" />
          </div>
          <p className="text-sm font-semibold tracking-wide text-[#0071e3]">E-LEARNING PORTAL</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-[-0.055em] sm:text-6xl lg:text-7xl">Learning, made clear.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-[#6e6e73] sm:text-xl">A calm, simple place to access courses, learning materials, assignments, and academic feedback from the Directorate of Continuing Education.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/login" className="inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-[#0077ed]">Access your portal <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/register" className="inline-flex items-center gap-2 rounded-full border border-black/[0.12] bg-white px-5 py-3 text-sm font-medium transition hover:bg-[#f5f5f7]">Create a student account</Link>
          </div>
        </div>
      </section>

      {announcements.length > 0 && <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:px-10 lg:pb-24"><div className="rounded-[2rem] border border-black/[0.07] bg-white p-8 shadow-[0_16px_40px_rgba(0,0,0,.06)] sm:p-10"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#e8f3ff] text-[#0071e3]"><BookOpen className="h-5 w-5" /></span><div><p className="text-sm font-semibold text-[#0071e3]">LATEST UPDATES</p><h2 className="text-2xl font-semibold tracking-[-0.04em]">Announcements</h2></div></div><div className="mt-7 grid gap-4 md:grid-cols-2">{announcements.slice(0, 4).map((item) => <article key={item.id} className={`rounded-2xl p-5 ${item.priority === 'high' ? 'border-2 border-amber-300 bg-amber-50 shadow-[0_0_0_5px_rgba(251,191,36,.12)] animate-pulse motion-reduce:animate-none' : 'bg-[#f5f5f7]'}`}>{item.priority === 'high' && <span className="mb-3 inline-flex rounded-full bg-amber-200 px-2.5 py-1 text-xs font-semibold text-amber-900">High priority</span>}<h3 className="font-semibold text-[#1d1d1f]">{item.title}</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#6e6e73]">{item.body}</p></article>)}</div></div></section>}

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:px-10 lg:pb-24">
        <div className="grid overflow-hidden rounded-[2rem] border border-black/[0.07] bg-white shadow-[0_16px_40px_rgba(0,0,0,.06)] lg:grid-cols-[1.15fr_.85fr]">
          <div className="p-8 sm:p-12">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e8f3ff] text-[#0071e3]"><GraduationCap className="h-5 w-5" /></div>
            <h2 className="mt-7 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">Everything you need to stay on track.</h2>
            <p className="mt-4 max-w-xl leading-7 text-[#6e6e73]">Your academic experience is organised around the work that matters: learning, submitting, and progressing.</p>
            <ul className="mt-8 space-y-4">
              {benefits.map((benefit) => <li key={benefit} className="flex items-center gap-3 text-sm font-medium"><span className="grid h-6 w-6 place-items-center rounded-full bg-[#e8f3ff] text-[#0071e3]"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span>{benefit}</li>)}
            </ul>
          </div>
          <div className="grid gap-px bg-black/[0.06] sm:grid-cols-2 lg:grid-cols-1">
            <article className="bg-[#f5f5f7] p-8 sm:p-10"><BookOpen className="h-6 w-6 text-[#0071e3]" /><h3 className="mt-5 text-xl font-semibold tracking-tight">Learn at your pace</h3><p className="mt-2 text-sm leading-6 text-[#6e6e73]">Open course resources whenever you need them.</p></article>
            <article className="bg-[#f5f5f7] p-8 sm:p-10"><ShieldCheck className="h-6 w-6 text-[#0071e3]" /><h3 className="mt-5 text-xl font-semibold tracking-tight">Built for your campus</h3><p className="mt-2 text-sm leading-6 text-[#6e6e73]">Secure access designed for the FCE(T) Bichi community.</p></article>
          </div>
        </div>
      </section>

      <PortalFooter />
    </main>
  )
}
