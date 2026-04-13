import { NextRequest, NextResponse } from 'next/server'
import { adminAuth, adminStorage } from '@/lib/firebase/admin'
import { cookies } from 'next/headers'

// Note: Removed edge runtime because firebase-admin requires Node.js standard libraries

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const bucketName = formData.get('bucket') as string || 'materials'
    const filePath = formData.get('filePath') as string || `${Date.now()}-${file.name}`

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get('__session')?.value

    if (!sessionCookie) {
       return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Authenticate user via Session Cookie
    const decodedToken = await adminAuth.verifySessionCookie(sessionCookie, true)
    if (!decodedToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const bucket = adminStorage.bucket()
    const fileRef = bucket.file(`${bucketName}/${filePath}`)
    
    await fileRef.save(buffer, {
      metadata: {
        contentType: file.type,
      }
    })
    
    // Make file public to generate a valid public URL
    await fileRef.makePublic()
    const publicUrl = fileRef.publicUrl()

    return NextResponse.json({ url: publicUrl, path: `${bucketName}/${filePath}` })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
