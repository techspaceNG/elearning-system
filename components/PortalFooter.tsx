import Link from "next/link"

export function PortalFooter({ dark = false }: { dark?: boolean }) {
  const text = dark ? "text-white/60" : "text-slate-500"
  const link = dark ? "text-white hover:text-white" : "text-slate-700 hover:text-blue-700"

  return (
    <footer className={`border-t ${dark ? "border-white/10" : "border-slate-200"} py-6 text-center text-sm ${text}`}>
      <p>
        Powered by <Link className={`font-semibold transition-colors ${link}`} href="https://techspacen.com.ng">techspacen.com.ng</Link>
        <span className="mx-2" aria-hidden="true">•</span>
        <a className={`font-semibold transition-colors ${link}`} href="mailto:support@techspacen.com.ng">support@techspacen.com.ng</a>
      </p>
    </footer>
  )
}
