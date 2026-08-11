import { CourseAccessManager } from '@/components/admin/CourseAccessManager'
import { requireRole } from '@/lib/auth'
import { adminDb } from '@/lib/firebase/admin'

export const dynamic = 'force-dynamic'

type ProfileRecord = { id: string; role?: string; isActive?: boolean; fullName?: string; email?: string; registrationNumber?: string }
type CourseRecord = { id: string; title?: string; lecturerId?: string; isGeneral?: boolean }

export default async function CourseAccessPage() {
  await requireRole('admin')
  const profiles = await adminDb.collection('profiles').get()
  const people: ProfileRecord[] = profiles.docs.map((doc) => ({ id: doc.id, ...(doc.data() as Omit<ProfileRecord, 'id'>) }))
  const lecturers = people.filter((person) => person.role === 'lecturer' && person.isActive !== false).map((person) => ({ id: person.id, name: person.fullName || person.email || 'Lecturer' }))
  const students = people.filter((person) => person.role === 'student' && person.isActive !== false).map((person) => ({ id: person.id, name: person.fullName || 'Student', registrationNumber: person.registrationNumber }))
  const courseRecords: CourseRecord[] = (await adminDb.collection('courses').get()).docs.map((doc) => ({ id: doc.id, ...(doc.data() as Omit<CourseRecord, 'id'>) }))
  const courses = courseRecords.map((course) => ({ id: course.id, title: course.title || 'Untitled course', lecturerId: course.lecturerId, lecturerName: lecturers.find((lecturer) => lecturer.id === course.lecturerId)?.name || 'Unassigned lecturer', isGeneral: course.isGeneral === true }))
  const [schoolSnapshot, departmentSnapshot] = await Promise.all([adminDb.collection('schools').where('isActive', '!=', false).get(), adminDb.collection('departments').where('isActive', '!=', false).get()])
  const schools = schoolSnapshot.docs.map((doc) => ({ id: doc.id, name: String(doc.data().name || '') })).filter((school) => school.name)
  const departments = departmentSnapshot.docs.map((doc) => ({ id: doc.id, name: String(doc.data().name || ''), schoolId: String(doc.data().schoolId || '') })).filter((department) => department.name && department.schoolId)
  return <div className="space-y-8"><section><p className="text-sm font-medium text-slate-500">Administration</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Courses and enrolment</h1><p className="mt-2 max-w-2xl text-slate-600">Create courses, assign lecturers, and give students access to learning content.</p></section><CourseAccessManager lecturers={lecturers} students={students} courses={courses} schools={schools} departments={departments} /></div>
}
