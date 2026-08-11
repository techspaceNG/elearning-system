'use client'

import { useMemo, useState, useTransition } from 'react'
import { BookOpen, GraduationCap, UserPlus } from 'lucide-react'
import { assignCourseToLecturer, createManagedCourse, deleteManagedCourse, enrollStudent } from '@/app/admin/dashboard/actions'

type Person = { id: string; name: string; registrationNumber?: string }
type Course = { id: string; title: string; lecturerName: string; lecturerId?: string; isGeneral?: boolean }
type School = { id: string; name: string }
type Department = { id: string; name: string; schoolId: string }

export function CourseAccessManager({ lecturers, students, courses, schools, departments }: { lecturers: Person[]; students: Person[]; courses: Course[]; schools: School[]; departments: Department[] }) {
  const [courseTitle, setCourseTitle] = useState('')
  const [description, setDescription] = useState('')
  const [school, setSchool] = useState('')
  const [department, setDepartment] = useState('')
  const [level, setLevel] = useState('')
  const [general, setGeneral] = useState(false)
  const [lecturerId, setLecturerId] = useState(lecturers[0]?.id || '')
  const [studentId, setStudentId] = useState('')
  const [courseId, setCourseId] = useState('')
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')
  const [isPending, startTransition] = useTransition()
  const filteredDepartments = departments.filter((item) => item.schoolId === school)
  const studentsShown = useMemo(() => students.filter((item) => `${item.name} ${item.registrationNumber || ''}`.toLowerCase().includes(search.toLowerCase().trim())), [students, search])

  function addCourse(event: React.FormEvent) {
    event.preventDefault(); setMessage('')
    startTransition(async () => {
      const result = await createManagedCourse({ title: courseTitle, description, lecturerId, school: general ? '' : schools.find((item) => item.id === school)?.name || '', department: general ? '' : filteredDepartments.find((item) => item.id === department)?.name || '', level: general ? '' : level, isGeneral: general })
      setMessage(result.error || 'Course created and lecturer assigned.')
      if (result.success) { setCourseTitle(''); setDescription(''); setSchool(''); setDepartment(''); setLevel(''); setGeneral(false) }
    })
  }
  function addEnrollment(event: React.FormEvent) {
    event.preventDefault(); setMessage('')
    startTransition(async () => { const result = await enrollStudent(studentId, courseId); setMessage(result.error || 'Course invitation sent. The student must accept it before enrolment is active.') })
  }
  function reassignCourse(courseId: string, newLecturerId: string) {
    if (!newLecturerId) return
    setMessage('')
    startTransition(async () => { const result = await assignCourseToLecturer(courseId, newLecturerId); setMessage(result.error || 'Course reassigned.') })
  }
  function removeCourse(course: Course) {
    if (!confirm(`Delete “${course.title}”? This also removes related course records.`)) return
    setMessage('')
    startTransition(async () => { const result = await deleteManagedCourse(course.id); setMessage(result.error || 'Course deleted.') })
  }

  return <div className="grid gap-6 xl:grid-cols-2">
    <form onSubmit={addCourse} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-center gap-3"><span className="rounded-xl bg-slate-100 p-2.5"><BookOpen className="h-5 w-5" /></span><div><h2 className="font-semibold text-slate-950">Create and assign a course</h2><p className="text-sm text-slate-500">Only the assigned lecturer can manage its content.</p></div></div><div className="mt-5 space-y-3"><input value={courseTitle} onChange={(e) => setCourseTitle(e.target.value)} required maxLength={140} placeholder="Course title" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /><textarea value={description} onChange={(e) => setDescription(e.target.value)} required maxLength={2000} rows={3} placeholder="Course description" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /><label className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium">General course <input type="checkbox" checked={general} onChange={(e) => setGeneral(e.target.checked)} className="h-4 w-4 accent-[#0071e3]" /></label><p className="text-xs text-slate-500">General courses are automatically available to every student.</p>{!general && <div className="grid gap-2 sm:grid-cols-3"><select value={school} onChange={(e) => { setSchool(e.target.value); setDepartment('') }} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="">All schools</option>{schools.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><select value={department} onChange={(e) => setDepartment(e.target.value)} disabled={!school} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm disabled:opacity-50"><option value="">All departments</option>{filteredDepartments.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><select value={level} onChange={(e) => setLevel(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="">All levels</option>{['100', '200', '300', '400'].map((item) => <option key={item} value={item}>{item}L</option>)}</select></div>}<select value={lecturerId} onChange={(e) => setLecturerId(e.target.value)} required className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="">Assign lecturer</option>{lecturers.map((lecturer) => <option key={lecturer.id} value={lecturer.id}>{lecturer.name}</option>)}</select><button disabled={isPending || !lecturers.length} className="w-full rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50">Create course</button></div></form>
    <form onSubmit={addEnrollment} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-center gap-3"><span className="rounded-xl bg-slate-100 p-2.5"><UserPlus className="h-5 w-5" /></span><div><h2 className="font-semibold text-slate-950">Invite a student to a course</h2><p className="text-sm text-slate-500">The student must accept before gaining access.</p></div></div><div className="mt-5 space-y-3"><input value={search} onChange={(e) => { setSearch(e.target.value); setStudentId('') }} placeholder="Search name or registration number" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />{search && <div className="max-h-36 overflow-y-auto rounded-xl border border-slate-200">{studentsShown.map((student) => <button type="button" key={student.id} onClick={() => { setStudentId(student.id); setSearch(`${student.name} — ${student.registrationNumber || ''}`) }} className={`block w-full px-3 py-2 text-left text-sm hover:bg-slate-50 ${studentId === student.id ? 'bg-blue-50' : ''}`}>{student.name} — {student.registrationNumber}</button>)}{!studentsShown.length && <p className="px-3 py-2 text-sm text-slate-500">No student found.</p>}</div>}<select value={courseId} onChange={(e) => setCourseId(e.target.value)} required className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="">Select course</option>{courses.filter((course) => !course.isGeneral).map((course) => <option key={course.id} value={course.id}>{course.title} — {course.lecturerName}</option>)}</select><button disabled={isPending || !studentId || !courseId} className="w-full rounded-xl bg-[#0071e3] px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50">Send invitation</button></div></form>
    {message && <p role="status" className="xl:col-span-2 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-700">{message}</p>}
    <div className="xl:col-span-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5"><GraduationCap className="h-5 w-5" /><div><h2 className="font-semibold">Assigned courses</h2><p className="text-sm text-slate-500">Reassign a lecturer or delete a course from here.</p></div></div><div className="divide-y divide-slate-100">{courses.map((course) => <div key={course.id} className="flex flex-col justify-between gap-3 px-6 py-4 text-sm sm:flex-row sm:items-center"><span className="font-medium text-slate-950">{course.title}{course.isGeneral && <span className="ml-2 rounded-full bg-blue-50 px-2 py-1 text-xs text-blue-700">General</span>}</span><div className="flex flex-wrap items-center gap-2"><select aria-label={`Assign lecturer for ${course.title}`} value={course.lecturerId || ''} onChange={(event) => reassignCourse(course.id, event.target.value)} disabled={isPending} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"><option value="">Unassigned</option>{lecturers.map((lecturer) => <option key={lecturer.id} value={lecturer.id}>{lecturer.name}</option>)}</select><button type="button" disabled={isPending} onClick={() => removeCourse(course)} className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50">Delete</button></div></div>)}</div></div>
  </div>
}
