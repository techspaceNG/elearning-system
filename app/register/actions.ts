'use server'

import { adminDb } from '@/lib/firebase/admin'

export type RegistrationSchool = { id: string; name: string }
export type RegistrationDepartment = { id: string; name: string; schoolId: string }

/** Public, read-only list used by the student-registration form. */
export async function getRegistrationAcademicStructure(): Promise<{ schools: RegistrationSchool[]; departments: RegistrationDepartment[]; error?: string }> {
  try {
    const [schoolsSnapshot, departmentsSnapshot] = await Promise.all([
      adminDb.collection('schools').where('isActive', '!=', false).get(),
      adminDb.collection('departments').where('isActive', '!=', false).get(),
    ])
    const schools = schoolsSnapshot.docs.map((doc) => ({ id: doc.id, name: String(doc.data().name || '') })).filter((item) => item.name)
    const departments = departmentsSnapshot.docs.map((doc) => ({ id: doc.id, name: String(doc.data().name || ''), schoolId: String(doc.data().schoolId || '') })).filter((item) => item.name && item.schoolId)
    return { schools, departments }
  } catch {
    return { schools: [], departments: [], error: 'Academic options are temporarily unavailable. Please try again later.' }
  }
}
