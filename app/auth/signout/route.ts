import { cookies } from 'next/headers'
import { NextResponse, type NextRequest } from 'next/server'

export async function POST(request: NextRequest) {
  const cookieStore = await cookies()
  cookieStore.delete('__session')
  
  // Return a redirect response successfully logging the user out visually
  return NextResponse.redirect(new URL('/login', request.url), 303)
}
