'use server'

import { cookies } from 'next/headers'
import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { redirect } from 'next/navigation'

export async function createSession(idToken: string, profileData?: { fullName?: string; email?: string; registrationNumber?: string; gender?: string; schoolId?: string; departmentId?: string; level?: string }) {
  try {
    const defaultAuth = adminAuth;
    const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
    const sessionCookie = await defaultAuth.createSessionCookie(idToken, { expiresIn });
    const cookieStore = await cookies();
    cookieStore.set('__session', sessionCookie, { maxAge: expiresIn, httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' });

    // Fetch or save user role from Admin SDK avoiding client Security Rules
    const decodedToken = await defaultAuth.verifyIdToken(idToken);
    
    if (profileData) {
      const email = profileData.email?.trim().toLowerCase().slice(0, 254) || decodedToken.email || ''
      const registrationNumber = profileData.registrationNumber?.trim().replace(/\s+/g, '').toUpperCase() || ''
      if (!registrationNumber || !profileData.gender || !profileData.schoolId || !profileData.departmentId || !profileData.level) return { error: 'Please complete all required registration details.' }
      const existing = await adminDb.collection('profiles').where('registrationNumber', '==', registrationNumber).limit(1).get()
      if (!existing.empty && existing.docs[0].id !== decodedToken.uid) return { error: 'This registration number is already in use.' }
      const [school, department] = await Promise.all([
        adminDb.collection('schools').doc(profileData.schoolId).get(),
        adminDb.collection('departments').doc(profileData.departmentId).get(),
      ])
      if (!school.exists || !department.exists || school.data()?.isActive === false || department.data()?.isActive === false || department.data()?.schoolId !== school.id) return { error: 'Choose a valid school and department.' }
      await adminDb.collection('profiles').doc(decodedToken.uid).set({
        fullName: profileData.fullName?.trim().slice(0, 100) || '',
        email,
        registrationNumber,
        gender: profileData.gender,
        school: String(school.data()?.name || '').trim().slice(0, 120),
        schoolId: school.id,
        department: String(department.data()?.name || '').trim().slice(0, 120),
        departmentId: department.id,
        level: profileData.level.trim().slice(0, 30),
        // Public registration always creates a student. Roles are changed only
        // by an existing administrator from the protected admin workspace.
        role: 'student',
        createdAt: new Date().toISOString(),
      }, { merge: true });
    }

    const profileDoc = await adminDb.collection('profiles').doc(decodedToken.uid).get();
    
    if (profileDoc.exists) {
      if (profileDoc.data()?.isActive === false) return { error: 'Your account has been deactivated. Please contact the administrator.' }
      await profileDoc.ref.set({ lastActivityAt: new Date().toISOString() }, { merge: true })
      const savedRole = profileDoc.data()?.role
      const role = savedRole === 'lecturer' || savedRole === 'admin' ? savedRole : 'student';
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
