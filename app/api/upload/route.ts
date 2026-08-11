import { NextRequest, NextResponse } from 'next/server'
import { adminAuth, adminDb, adminStorage } from '@/lib/firebase/admin'
import { cookies } from 'next/headers'
import { enforceSessionActivity } from '@/lib/auth'

const fileTypes: Record<string, { extension: string; maxSize: number; roles: Array<'student' | 'lecturer'> }> = {
  'application/pdf': { extension: 'pdf', maxSize: 16 * 1024 * 1024, roles: ['student', 'lecturer'] },
  'application/msword': { extension: 'doc', maxSize: 16 * 1024 * 1024, roles: ['student', 'lecturer'] },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { extension: 'docx', maxSize: 16 * 1024 * 1024, roles: ['student', 'lecturer'] },
  'audio/mpeg': { extension: 'mp3', maxSize: 128 * 1024 * 1024, roles: ['lecturer'] },
  'audio/wav': { extension: 'wav', maxSize: 128 * 1024 * 1024, roles: ['lecturer'] },
  'video/mp4': { extension: 'mp4', maxSize: 512 * 1024 * 1024, roles: ['lecturer'] },
}

export async function POST(request: NextRequest) {
  try {
    const sessionCookie = (await cookies()).get('__session')?.value
    if (!sessionCookie) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const claims = await adminAuth.verifySessionCookie(sessionCookie, true)
    const profile = await adminDb.collection('profiles').doc(claims.uid).get()
    const role = profile.data()?.role
    if ((role !== 'student' && role !== 'lecturer') || profile.data()?.isActive === false) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    await enforceSessionActivity(claims.uid, profile.data())

    const file = (await request.formData()).get('file')
    if (!(file instanceof File)) return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    const policy = fileTypes[file.type]
    if (!policy || !policy.roles.includes(role) || file.size <= 0 || file.size > policy.maxSize) return NextResponse.json({ error: 'This file type or size is not allowed.' }, { status: 400 })

    const objectPath = `private/${role}/${claims.uid}/${crypto.randomUUID()}.${policy.extension}`
    const object = adminStorage.bucket().file(objectPath)
    await object.save(Buffer.from(await file.arrayBuffer()), { metadata: { contentType: file.type, cacheControl: 'private, max-age=0' } })
    const [url] = await object.getSignedUrl({ action: 'read', expires: Date.now() + 60 * 60 * 1000 })
    return NextResponse.json({ url, path: objectPath })
  } catch {
    return NextResponse.json({ error: 'Unable to upload this file.' }, { status: 500 })
  }
}
