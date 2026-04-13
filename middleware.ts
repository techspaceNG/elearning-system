import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const sessionCookie = request.cookies.get('__session')?.value

  const { pathname } = request.nextUrl
  
  if (pathname.startsWith('/login') || pathname.startsWith('/register')) {
    if (sessionCookie) {
      // Edge restricts full firebase-admin verification.
      // Redirect to a dashboard, Server Components will securely verify role.
      return NextResponse.redirect(new URL('/student/dashboard', request.url))
    }
    return NextResponse.next()
  }

  const isProtectedRoute = pathname.startsWith('/dashboard') || 
                           pathname.startsWith('/student') || 
                           pathname.startsWith('/lecturer') || 
                           pathname.startsWith('/admin')

  if (isProtectedRoute && !sessionCookie) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
