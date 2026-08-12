'use server'

import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import type { PortalRole } from '@/lib/auth'
import { enforceSessionActivity } from '@/lib/auth'
import { recordAudit } from '@/lib/audit'
import { createPortalNotification } from '@/lib/portal-notifications'

const allowedRoles: PortalRole[] = ['student', 'lecturer', 'admin']

function cleanName(value: string, maxLength = 100) {
  return value.trim().replace(/\s+/g, ' ').slice(0, maxLength)
}

async function requireAdmin() {
  const sessionCookie = (await cookies()).get('__session')?.value
  if (!sessionCookie) throw new Error('Unauthorized')

  const claims = await adminAuth.verifySessionCookie(sessionCookie, true)
  const profile = await adminDb.collection('profiles').doc(claims.uid).get()
  if (profile.data()?.role !== 'admin') throw new Error('Administrator access is required')
  if (profile.data()?.isActive === false) throw new Error('This administrator account is inactive')
  await enforceSessionActivity(claims.uid, profile.data())
  return claims.uid
}

export async function updateUserRole(userId: string, role: PortalRole) {
  try {
    const adminId = await requireAdmin()
    if (!userId || !allowedRoles.includes(role)) return { error: 'Please select a valid role.' }
    if (userId === adminId && role !== 'admin') return { error: 'You cannot remove your own administrator access.' }

    const profileRef = adminDb.collection('profiles').doc(userId)
    const profile = await profileRef.get()
    if (!profile.exists) return { error: 'User profile not found.' }

    if (profile.data()?.role === 'admin' && role !== 'admin') {
      const admins = await adminDb.collection('profiles').where('role', '==', 'admin').count().get()
      if (admins.data().count <= 1) return { error: 'At least one administrator must remain.' }
    }

    await profileRef.update({ role, roleUpdatedAt: new Date().toISOString(), roleUpdatedBy: adminId })
    await recordAudit(adminId, 'role_updated', 'profile', userId, { role })
    revalidatePath('/admin/dashboard')
    revalidatePath('/admin/dashboard/students')
    revalidatePath('/admin/dashboard/lecturers')
    return { success: true }
  } catch {
    return { error: 'Unable to update the user role.' }
  }
}

export async function createSchool(name: string) {
  try {
    const adminId = await requireAdmin()
    const cleanedName = cleanName(name)
    if (cleanedName.length < 2) return { error: 'Enter a school name with at least two characters.' }
    const normalizedName = cleanedName.toLocaleLowerCase()
    const existing = await adminDb.collection('schools').where('normalizedName', '==', normalizedName).limit(1).get()
    if (!existing.empty) return { error: 'This school already exists.' }
    await adminDb.collection('schools').add({ name: cleanedName, normalizedName, isActive: true, createdAt: new Date().toISOString(), createdBy: adminId })
    await recordAudit(adminId, 'school_created', 'school', cleanedName)
    revalidatePath('/admin/dashboard/academic-structure')
    return { success: true }
  } catch {
    return { error: 'Unable to create the school.' }
  }
}

export async function createDepartment(schoolId: string, name: string) {
  try {
    const adminId = await requireAdmin()
    const cleanedName = cleanName(name)
    if (!schoolId || cleanedName.length < 2) return { error: 'Choose a school and enter a department name.' }
    const school = await adminDb.collection('schools').doc(schoolId).get()
    if (!school.exists) return { error: 'The selected school no longer exists.' }
    const normalizedName = cleanedName.toLocaleLowerCase()
    const existing = await adminDb.collection('departments').where('schoolId', '==', schoolId).where('normalizedName', '==', normalizedName).limit(1).get()
    if (!existing.empty) return { error: 'This department already exists in that school.' }
    await adminDb.collection('departments').add({ schoolId, name: cleanedName, normalizedName, isActive: true, createdAt: new Date().toISOString(), createdBy: adminId })
    await recordAudit(adminId, 'department_created', 'department', cleanedName, { schoolId })
    revalidatePath('/admin/dashboard/academic-structure')
    return { success: true }
  } catch {
    return { error: 'Unable to create the department.' }
  }
}

export async function bulkCreateSchools(names: string[]) {
  try {
    const adminId = await requireAdmin(); const unique = [...new Set(names.map((name) => cleanName(name)).filter((name) => name.length >= 2).map((name) => name.toLowerCase()))]
    if (!unique.length) return { error: 'The CSV does not contain valid school names.' }
    const existing = await adminDb.collection('schools').get(); const known = new Set(existing.docs.map((doc) => String(doc.data().normalizedName || '')))
    const batch = adminDb.batch(); let created = 0
    unique.forEach((normalizedName) => { if (!known.has(normalizedName)) { const ref = adminDb.collection('schools').doc(); batch.set(ref, { name: normalizedName.replace(/\b\w/g, (letter) => letter.toUpperCase()), normalizedName, isActive: true, createdAt: new Date().toISOString(), createdBy: adminId }); created++ } })
    if (created) await batch.commit(); await recordAudit(adminId, 'schools_bulk_imported', 'schools', 'bulk', { created }); revalidatePath('/admin/dashboard/academic-structure'); return { success: true, created, skipped: unique.length - created }
  } catch { return { error: 'Unable to import schools.' } }
}

export async function bulkCreateDepartments(rows: { schoolId: string; name: string }[]) {
  try {
    const adminId = await requireAdmin(); const schools = await adminDb.collection('schools').get(); const schoolIds = new Set(schools.docs.map((doc) => doc.id)); const existing = await adminDb.collection('departments').get(); const known = new Set(existing.docs.map((doc) => `${doc.data().schoolId}:${doc.data().normalizedName}`)); const batch = adminDb.batch(); let created = 0; let skipped = 0
    rows.forEach((row) => { const name = cleanName(row.name); const normalizedName = name.toLowerCase(); const key = `${row.schoolId}:${normalizedName}`; if (!schoolIds.has(row.schoolId) || name.length < 2 || known.has(key)) { skipped++; return } batch.set(adminDb.collection('departments').doc(), { schoolId: row.schoolId, name, normalizedName, isActive: true, createdAt: new Date().toISOString(), createdBy: adminId }); known.add(key); created++ })
    if (!created) return { error: 'No valid new departments were found in the CSV.' }; await batch.commit(); await recordAudit(adminId, 'departments_bulk_imported', 'departments', 'bulk', { created, skipped }); revalidatePath('/admin/dashboard/academic-structure'); return { success: true, created, skipped }
  } catch { return { error: 'Unable to import departments.' } }
}

export async function createAcademicSession(name: string) {
  try {
    const adminId = await requireAdmin()
    const cleanedName = cleanName(name, 30)
    if (cleanedName.length < 3) return { error: 'Enter an academic session, for example 2026/2027.' }
    const normalizedName = cleanedName.toLocaleLowerCase()
    const existing = await adminDb.collection('academicSessions').where('normalizedName', '==', normalizedName).limit(1).get()
    if (!existing.empty) return { error: 'This academic session already exists.' }
    await adminDb.collection('academicSessions').add({ name: cleanedName, normalizedName, isActive: true, createdAt: new Date().toISOString(), createdBy: adminId })
    await recordAudit(adminId, 'academic_session_created', 'academicSession', cleanedName)
    revalidatePath('/admin/dashboard/academic-structure')
    return { success: true }
  } catch {
    return { error: 'Unable to create the academic session.' }
  }
}

export async function createSemester(sessionId: string, name: string) {
  try {
    const adminId = await requireAdmin()
    const cleanedName = cleanName(name, 40)
    if (!sessionId || cleanedName.length < 2) return { error: 'Choose a session and enter a semester name.' }
    const session = await adminDb.collection('academicSessions').doc(sessionId).get()
    if (!session.exists) return { error: 'The selected academic session no longer exists.' }
    const normalizedName = cleanedName.toLocaleLowerCase()
    const existing = await adminDb.collection('semesters').where('sessionId', '==', sessionId).where('normalizedName', '==', normalizedName).limit(1).get()
    if (!existing.empty) return { error: 'This semester already exists in that session.' }
    await adminDb.collection('semesters').add({ sessionId, name: cleanedName, normalizedName, isActive: true, createdAt: new Date().toISOString(), createdBy: adminId })
    await recordAudit(adminId, 'semester_created', 'semester', cleanedName, { sessionId })
    revalidatePath('/admin/dashboard/academic-structure')
    return { success: true }
  } catch {
    return { error: 'Unable to create the semester.' }
  }
}

export async function setAcademicStructureStatus(collection: 'schools' | 'departments' | 'academicSessions' | 'semesters', id: string, isActive: boolean) {
  try {
    const adminId = await requireAdmin()
    if (!id) return { error: 'A valid record is required.' }
    const record = await adminDb.collection(collection).doc(id).get()
    if (!record.exists) return { error: 'That record no longer exists.' }
    await record.ref.update({ isActive, updatedAt: new Date().toISOString(), updatedBy: adminId })
    await recordAudit(adminId, 'academic_structure_status_updated', collection, id, { isActive })
    revalidatePath('/admin/dashboard/academic-structure')
    return { success: true }
  } catch {
    return { error: 'Unable to update the record.' }
  }
}

export async function setUserActive(userId: string, isActive: boolean) {
  try {
    const adminId = await requireAdmin()
    if (!userId) return { error: 'A valid user is required.' }
    if (userId === adminId && !isActive) return { error: 'You cannot deactivate your own account.' }
    const user = await adminDb.collection('profiles').doc(userId).get()
    if (!user.exists) return { error: 'User profile not found.' }
    await user.ref.update({ isActive, updatedAt: new Date().toISOString(), updatedBy: adminId })
    await recordAudit(adminId, 'account_status_updated', 'profile', userId, { isActive })
    revalidatePath('/admin/dashboard')
    revalidatePath('/admin/dashboard/students')
    revalidatePath('/admin/dashboard/lecturers')
    return { success: true }
  } catch { return { error: 'Unable to update account status.' } }
}

export async function deleteManagedUser(userId: string) {
  try {
    const adminId = await requireAdmin()
    if (!userId || userId === adminId) return { error: 'You cannot delete your own account.' }
    const profile = await adminDb.collection('profiles').doc(userId).get()
    if (!profile.exists || !['student', 'lecturer'].includes(String(profile.data()?.role))) return { error: 'Only student and lecturer accounts can be deleted here.' }
    const batch = adminDb.batch()
    batch.delete(profile.ref)
    const enrollments = await adminDb.collection('enrollments').where('studentId', '==', userId).get()
    enrollments.docs.forEach((doc) => batch.delete(doc.ref))
    if (profile.data()?.role === 'lecturer') {
      const courses = await adminDb.collection('courses').where('lecturerId', '==', userId).get()
      courses.docs.forEach((doc) => batch.update(doc.ref, { lecturerId: '', updatedAt: new Date().toISOString(), updatedBy: adminId }))
    }
    await batch.commit()
    await adminAuth.deleteUser(userId)
    await recordAudit(adminId, 'account_deleted', 'profile', userId, { role: profile.data()?.role })
    ;['/admin/dashboard/students', '/admin/dashboard/lecturers', '/admin/dashboard/course-access'].forEach((path) => revalidatePath(path))
    return { success: true }
  } catch { return { error: 'Unable to delete this account.' } }
}

export async function resetUserPassword(userId: string, temporaryPassword: string) {
  try {
    const adminId = await requireAdmin()
    if (!userId || temporaryPassword.length < 8 || temporaryPassword.length > 128) return { error: 'Use a temporary password between 8 and 128 characters.' }
    const profile = await adminDb.collection('profiles').doc(userId).get()
    if (!profile.exists) return { error: 'User profile not found.' }
    await adminAuth.updateUser(userId, { password: temporaryPassword })
    await recordAudit(adminId, 'password_reset', 'profile', userId)
    return { success: true }
  } catch { return { error: 'Unable to reset password.' } }
}

export async function createLecturer(data: { fullName: string; email: string; password: string }) {
  try {
    const adminId = await requireAdmin()
    const fullName = cleanName(data.fullName)
    const email = data.email.trim().toLowerCase().slice(0, 254)
    if (fullName.length < 2 || !/^\S+@\S+\.\S+$/.test(email)) return { error: 'Enter the lecturer\'s full name and a valid email address.' }
    if (data.password.length < 8 || data.password.length > 128) return { error: 'Use a password between 8 and 128 characters.' }
    const user = await adminAuth.createUser({ email, password: data.password, displayName: fullName })
    await adminDb.collection('profiles').doc(user.uid).set({
      fullName,
      email,
      role: 'lecturer',
      isActive: true,
      createdAt: new Date().toISOString(),
      createdBy: adminId,
    })
    await recordAudit(adminId, 'lecturer_created', 'profile', user.uid, { email, fullName })
    revalidatePath('/admin/dashboard')
    revalidatePath('/admin/dashboard/lecturers')
    return { success: true }
  } catch (error: unknown) {
    const code = typeof error === 'object' && error && 'code' in error ? String(error.code) : ''
    return { error: code === 'auth/email-already-exists' ? 'An account already exists for that email address.' : 'Unable to create the lecturer account.' }
  }
}

export async function savePortalSettings(data: { portalName: string; supportEmail: string; logoUrl?: string; chatEnabled?: boolean }) {
  try {
    const adminId = await requireAdmin()
    const portalName = cleanName(data.portalName, 180)
    const supportEmail = data.supportEmail.trim().toLowerCase().slice(0, 254)
    if (portalName.length < 3 || !/^\S+@\S+\.\S+$/.test(supportEmail)) return { error: 'Enter a portal name and a valid support email address.' }
    const logoUrl = data.logoUrl?.trim() || '/logo.png'
    if (!(logoUrl.startsWith('/') || /^https:\/\//.test(logoUrl))) return { error: 'Use a site path or an HTTPS address for the logo.' }
    await adminDb.collection('settings').doc('portal').set({ portalName, supportEmail, logoUrl, chatEnabled: data.chatEnabled !== false, updatedAt: new Date().toISOString(), updatedBy: adminId }, { merge: true })
    await recordAudit(adminId, 'portal_settings_updated', 'settings', 'portal', { portalName, supportEmail })
    revalidatePath('/admin/dashboard/settings')
    return { success: true }
  } catch { return { error: 'Unable to save the portal settings.' } }
}

export async function updateManagedProfile(userId: string, data: { fullName: string; registrationNumber?: string; email?: string; schoolId?: string; departmentId?: string }) {
  try {
    const adminId = await requireAdmin()
    const profile = await adminDb.collection('profiles').doc(userId).get()
    if (!profile.exists) return { error: 'User profile not found.' }
    const fullName = cleanName(data.fullName)
    if (fullName.length < 2) return { error: 'Enter a full name.' }
    const update: Record<string, string> = { fullName, updatedAt: new Date().toISOString(), updatedBy: adminId }
    if (profile.data()?.role === 'student') {
      const registrationNumber = cleanName(data.registrationNumber || '', 60).toUpperCase()
      if (!registrationNumber) return { error: 'A registration number is required for students.' }
      const existing = await adminDb.collection('profiles').where('registrationNumber', '==', registrationNumber).limit(1).get()
      if (!existing.empty && existing.docs[0].id !== userId) return { error: 'That registration number is already in use.' }
      update.registrationNumber = registrationNumber
      if (!data.schoolId || !data.departmentId) return { error: 'Choose the student\'s school and department.' }
      const [school, department] = await Promise.all([adminDb.collection('schools').doc(data.schoolId).get(), adminDb.collection('departments').doc(data.departmentId).get()])
      if (!school.exists || !department.exists || department.data()?.schoolId !== school.id || school.data()?.isActive === false || department.data()?.isActive === false) return { error: 'Choose a valid school and department.' }
      update.school = String(school.data()?.name || '')
      update.schoolId = school.id
      update.department = String(department.data()?.name || '')
      update.departmentId = department.id
    } else if (data.email) {
      const email = data.email.trim().toLowerCase().slice(0, 254)
      if (!/^\S+@\S+\.\S+$/.test(email)) return { error: 'Enter a valid email address.' }
      update.email = email
      await adminAuth.updateUser(userId, { displayName: fullName, email })
    }
    await profile.ref.update(update)
    await recordAudit(adminId, 'profile_updated', 'profile', userId)
    ;['/admin/dashboard', '/admin/dashboard/students', '/admin/dashboard/lecturers'].forEach((path) => revalidatePath(path))
    return { success: true }
  } catch { return { error: 'Unable to update this profile.' } }
}

export async function assignCourseToLecturer(courseId: string, lecturerId: string) {
  try {
    const adminId = await requireAdmin()
    const [course, lecturer] = await Promise.all([adminDb.collection('courses').doc(courseId).get(), adminDb.collection('profiles').doc(lecturerId).get()])
    if (!course.exists || !lecturer.exists || lecturer.data()?.role !== 'lecturer') return { error: 'Choose a valid course and lecturer.' }
    await course.ref.update({ lecturerId, updatedAt: new Date().toISOString(), updatedBy: adminId })
    await recordAudit(adminId, 'course_reassigned', 'course', courseId, { lecturerId })
    revalidatePath('/admin/dashboard/lecturers'); revalidatePath('/admin/dashboard/course-access')
    return { success: true }
  } catch { return { error: 'Unable to assign the course.' } }
}

export async function deleteManagedCourse(courseId: string) {
  try {
    const adminId = await requireAdmin()
    const course = await adminDb.collection('courses').doc(courseId).get()
    if (!course.exists) return { error: 'Course not found.' }
    const [enrolments, assignments, materials, announcements] = await Promise.all([
      adminDb.collection('enrollments').where('courseId', '==', courseId).get(),
      adminDb.collection('assignments').where('courseId', '==', courseId).get(),
      adminDb.collection('materials').where('courseId', '==', courseId).get(),
      adminDb.collection('announcements').where('courseId', '==', courseId).get(),
    ])
    const related = [...enrolments.docs, ...assignments.docs, ...materials.docs, ...announcements.docs]
    if (related.length > 450) return { error: 'This course has too much related data to delete at once. Archive it instead.' }
    const batch = adminDb.batch(); batch.delete(course.ref); related.forEach((doc) => batch.delete(doc.ref)); await batch.commit()
    await recordAudit(adminId, 'course_deleted', 'course', courseId, { relatedRecords: related.length })
    revalidatePath('/admin/dashboard/course-access'); revalidatePath('/admin/dashboard/lecturers')
    return { success: true }
  } catch { return { error: 'Unable to delete the course.' } }
}

export async function savePortalAnnouncement(data: { id?: string; title: string; body: string; published: boolean; priority?: 'normal' | 'high' }) {
  try {
    const adminId = await requireAdmin()
    const title = cleanName(data.title, 160); const body = data.body.trim().slice(0, 5000)
    if (title.length < 3 || body.length < 3) return { error: 'Enter an announcement title and message.' }
    const priority = data.priority === 'high' ? 'high' : 'normal'
    const payload = { title, body, published: data.published, priority, updatedAt: new Date().toISOString(), updatedBy: adminId, audience: 'public' }
    const ref = data.id ? adminDb.collection('portalAnnouncements').doc(data.id) : adminDb.collection('portalAnnouncements').doc()
    await ref.set({ ...payload, ...(data.id ? {} : { createdAt: new Date().toISOString(), createdBy: adminId }) }, { merge: true })
    await recordAudit(adminId, data.id ? 'portal_announcement_updated' : 'portal_announcement_created', 'portalAnnouncement', ref.id)
    revalidatePath('/'); revalidatePath('/admin/dashboard/announcements')
    return { success: true }
  } catch { return { error: 'Unable to save the announcement.' } }
}

export async function deletePortalAnnouncement(id: string) {
  try { const adminId = await requireAdmin(); if (!id) return { error: 'Announcement not found.' }; await adminDb.collection('portalAnnouncements').doc(id).delete(); await recordAudit(adminId, 'portal_announcement_deleted', 'portalAnnouncement', id); revalidatePath('/'); revalidatePath('/admin/dashboard/announcements'); return { success: true } } catch { return { error: 'Unable to delete the announcement.' } }
}

export async function createManagedCourse(data: { title: string; description: string; lecturerId: string; school?: string; department?: string; level?: string; isGeneral?: boolean }) {
  try {
    const adminId = await requireAdmin()
    const title = cleanName(data.title, 140)
    const description = cleanName(data.description, 2000)
    if (!title || !data.lecturerId) return { error: 'Course title and lecturer are required.' }
    const lecturer = await adminDb.collection('profiles').doc(data.lecturerId).get()
    if (!lecturer.exists || lecturer.data()?.role !== 'lecturer') return { error: 'Choose a valid lecturer.' }
    const course = await adminDb.collection('courses').add({ title, description, lecturerId: data.lecturerId, school: cleanName(data.school || ''), department: cleanName(data.department || ''), level: cleanName(data.level || '', 30), isGeneral: data.isGeneral === true, isActive: true, createdAt: new Date().toISOString(), createdBy: adminId })
    await recordAudit(adminId, 'course_created', 'course', course.id, { lecturerId: data.lecturerId, title })
    revalidatePath('/admin/dashboard/course-access')
    return { success: true }
  } catch { return { error: 'Unable to create course.' } }
}

export async function enrollStudent(studentId: string, courseId: string) {
  try {
    const adminId = await requireAdmin()
    const student = await adminDb.collection('profiles').doc(studentId).get()
    const course = await adminDb.collection('courses').doc(courseId).get()
    if (!student.exists || student.data()?.role !== 'student' || !course.exists) return { error: 'Choose a valid student and course.' }
    const studentData = student.data()
    const courseData = course.data()
    if (courseData?.isGeneral === true) return { error: 'General courses are available to all students without individual enrolment.' }
    const matches = (field: 'school' | 'department' | 'level') => !courseData?.[field] || courseData[field] === studentData?.[field]
    if (!matches('school') || !matches('department') || !matches('level')) return { error: 'This student does not match the course school, department, or level.' }
    await adminDb.collection('enrollments').doc(`${courseId}_${studentId}`).set({ studentId, courseId, status: 'pending', assignedAt: new Date().toISOString(), assignedBy: adminId }, { merge: true })
    await createPortalNotification({ recipientId: studentId, type: 'enrolment_invite', courseId, title: 'Course invitation', body: `You have been invited to enrol in ${String(courseData?.title || 'a course')}. Accept the invitation from your course enrolment panel.`, uniqueKey: `invite_${courseId}` })
    if (typeof courseData?.lecturerId === 'string' && courseData.lecturerId) await createPortalNotification({ recipientId: courseData.lecturerId, type: 'student_enrolled', courseId, title: 'Student invited to your course', body: `${String(studentData?.fullName || 'A student')} (${String(studentData?.registrationNumber || 'no registration number')}) has been invited to ${String(courseData?.title || 'your course')}.`, uniqueKey: `invited_${courseId}_${studentId}` })
    await recordAudit(adminId, 'student_enrolment_assigned', 'enrollment', `${courseId}_${studentId}`, { studentId, courseId })
    revalidatePath('/admin/dashboard/course-access')
    return { success: true }
  } catch { return { error: 'Unable to enrol student.' } }
}

export async function bulkEnrollStudents(courseId: string, registrationNumbers: string[]) {
  try {
    const adminId = await requireAdmin()
    if (!courseId || registrationNumbers.length > 200) return { error: 'Choose a course and upload no more than 200 students at a time.' }
    const course = await adminDb.collection('courses').doc(courseId).get()
    if (!course.exists || course.data()?.isGeneral === true) return { error: 'Choose a valid non-general course.' }
    const numbers = [...new Set(registrationNumbers.map((item) => cleanName(item, 60).toUpperCase()).filter(Boolean))]
    if (!numbers.length) return { error: 'No registration numbers were found in the CSV.' }
    const batch = adminDb.batch(); let enrolled = 0; let skipped = 0
    for (const number of numbers) {
      const profile = await adminDb.collection('profiles').where('registrationNumber', '==', number).limit(1).get()
      if (profile.empty || profile.docs[0].data()?.role !== 'student') { skipped++; continue }
      const student = profile.docs[0]; const courseData = course.data(); const studentData = student.data()
      const matches = (field: 'school' | 'department' | 'level') => !courseData?.[field] || courseData[field] === studentData?.[field]
      if (!matches('school') || !matches('department') || !matches('level')) { skipped++; continue }
      const ref = adminDb.collection('enrollments').doc(`${courseId}_${student.id}`); const existing = await ref.get()
      if (existing.exists) { skipped++; continue }
      batch.set(ref, { studentId: student.id, courseId, enrolledAt: new Date().toISOString(), enrolledBy: adminId }); enrolled++
    }
    if (enrolled) await batch.commit()
    await recordAudit(adminId, 'students_bulk_enrolled', 'course', courseId, { enrolled, skipped })
    revalidatePath('/admin/dashboard/course-access')
    return { success: true, enrolled, skipped }
  } catch { return { error: 'Unable to import the enrolments.' } }
}
