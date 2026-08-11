'use server'

import { cookies } from 'next/headers'
import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { redirect } from 'next/navigation'

export async function createSession(idToken: string, profileData?: any) {
  try {
    const defaultAuth = adminAuth;
    const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
    const sessionCookie = await defaultAuth.createSessionCookie(idToken, { expiresIn });
    const cookieStore = await cookies();
    cookieStore.set('__session', sessionCookie, { maxAge: expiresIn, httpOnly: true, secure: true, path: '/' });

    // Fetch or save user role from Admin SDK avoiding client Security Rules
    const decodedToken = await defaultAuth.verifyIdToken(idToken);
    
    if (profileData) {
      await adminDb.collection('profiles').doc(decodedToken.uid).set(profileData, { merge: true });
    }

    const profileDoc = await adminDb.collection('profiles').doc(decodedToken.uid).get();
    
    if (profileDoc.exists) {
      const role = profileDoc.data()?.role || 'student';
      redirect(`/${role}/dashboard`);
    } else {
      redirect('/student/dashboard');
    }
  } catch (err: any) {
    if (err.message === 'NEXT_REDIRECT') throw err;
    console.error("Session creation error", err)
    return { error: 'Failed to create session' };
  }
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete('__session');
  redirect('/login');
}
