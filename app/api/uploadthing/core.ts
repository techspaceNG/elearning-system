import { createUploadthing, type FileRouter } from "uploadthing/next";
import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { enforceSessionActivity } from '@/lib/auth'

const f = createUploadthing();

export const ourFileRouter = {
  materialUploader: f({ 
    pdf: { maxFileSize: "16MB", maxFileCount: 1 }, 
    text: { maxFileSize: "16MB", maxFileCount: 1 },
    blob: { maxFileSize: "16MB", maxFileCount: 1 },
    /* UploadThing supports binary size steps. Client-side validation enforces
       the exact 10 MB and 50 MB product limits before upload begins. */
    audio: { maxFileSize: "16MB", maxFileCount: 1 },
    video: { maxFileSize: "64MB", maxFileCount: 1 }
  })
    .middleware(async ({ req }) => {
      const cookieHeader = req.headers.get('cookie') || ''
      const encodedSession = cookieHeader.match(/(?:^|;\s*)__session=([^;]+)/)?.[1]
      if (!encodedSession) throw new Error('Unauthorized')
      const claims = await adminAuth.verifySessionCookie(decodeURIComponent(encodedSession), true)
      const profile = await adminDb.collection('profiles').doc(claims.uid).get()
      const role = profile.data()?.role
      if ((role !== 'student' && role !== 'lecturer') || profile.data()?.isActive === false) throw new Error('Unauthorized')
      await enforceSessionActivity(claims.uid, profile.data())
      return { userId: claims.uid, role }
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { url: file.url, uploadedBy: metadata.userId };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
