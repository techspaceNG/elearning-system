'use client'

import { useMemo, useState, useTransition } from 'react'
import { Pencil } from 'lucide-react'
import { deleteManagedUser, setUserActive, updateManagedProfile } from '@/app/admin/dashboard/actions'

type Student = { id: string; fullName: string; registrationNumber: string; school: string; schoolId?: string; department: string; departmentId?: string; isActive: boolean }
type School = { id: string; name: string }
type Department = { id: string; name: string; schoolId: string }

export function StudentDirectory({ students, schools, departments }: { students: Student[]; schools: School[]; departments: Department[] }) {
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Student | null>(null)
  const [fullName, setFullName] = useState('')
  const [registrationNumber, setRegistrationNumber] = useState('')
  const [schoolId, setSchoolId] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [message, setMessage] = useState('')
  const [isPending, startTransition] = useTransition()
  const shown = useMemo(() => students.filter((student) => `${student.fullName} ${student.registrationNumber}`.toLowerCase().includes(query.toLowerCase().trim())), [students, query])
  const relevantDepartments = departments.filter((department) => department.schoolId === schoolId)

  function openEdit(student: Student) {
    const selectedSchool = schools.find((item) => item.id === student.schoolId) || schools.find((item) => item.name === student.school)
    setEditing(student); setFullName(student.fullName); setRegistrationNumber(student.registrationNumber); setSchoolId(selectedSchool?.id || '')
    setDepartmentId(departments.find((item) => item.id === student.departmentId && item.schoolId === selectedSchool?.id)?.id || departments.find((item) => item.name === student.department && item.schoolId === selectedSchool?.id)?.id || '')
    setMessage('')
  }
  function save(event: React.FormEvent) {
    event.preventDefault(); if (!editing) return
    startTransition(async () => { const result = await updateManagedProfile(editing.id, { fullName, registrationNumber, schoolId, departmentId }); setMessage(result.error || 'Student details saved.'); if (result.success) setEditing(null) })
  }
  function toggle(student: Student) {
    if (!confirm(`${student.isActive ? 'Deactivate' : 'Activate'} ${student.fullName}?`)) return
    startTransition(async () => { const result = await setUserActive(student.id, !student.isActive); setMessage(result.error || 'Account status updated.') })
  }
  function remove(student: Student) {
    if (!confirm(`Delete ${student.fullName}? This cannot be undone.`)) return
    startTransition(async () => { const result = await deleteManagedUser(student.id); setMessage(result.error || 'Student deleted.') })
  }

  return <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-semibold text-slate-950">Students</h2><p className="text-sm text-slate-500">School and department options come from the academic structure.</p></div><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or registration number" className="rounded-xl border border-slate-200 px-3 py-2 text-sm" /></div>
    {message && <p role="status" className="mx-6 mt-4 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700">{message}</p>}
    <div className="overflow-x-auto"><table className="min-w-[900px] w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-6 py-3 font-medium">Name</th><th className="px-6 py-3 font-medium">Registration number</th><th className="px-6 py-3 font-medium">School</th><th className="px-6 py-3 font-medium">Department</th><th className="px-6 py-3 font-medium">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{shown.map((student) => <tr key={student.id}><td className="px-6 py-4 font-medium text-slate-950">{student.fullName}</td><td className="px-6 py-4 text-slate-600">{student.registrationNumber}</td><td className="px-6 py-4 text-slate-600">{student.school || '—'}</td><td className="px-6 py-4 text-slate-600">{student.department || '—'}</td><td className="px-6 py-4"><div className="flex flex-wrap gap-2"><button type="button" onClick={() => openEdit(student)} className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium hover:bg-slate-50"><Pencil className="mr-1 inline h-3.5 w-3.5" />Edit student</button><button type="button" disabled={isPending} onClick={() => toggle(student)} className="rounded-full border border-amber-200 px-3 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-50 disabled:opacity-50">{student.isActive ? 'Deactivate' : 'Activate'}</button><button type="button" disabled={isPending} onClick={() => remove(student)} className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50">Delete</button></div></td></tr>)}</tbody></table></div>
    {editing && <div role="dialog" aria-modal="true" aria-labelledby="edit-student-title" className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/30 p-4"><form onSubmit={save} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"><h2 id="edit-student-title" className="text-lg font-semibold">Edit student</h2><div className="mt-5 space-y-3"><label className="block text-sm font-medium">Full name<input required value={fullName} onChange={(event) => setFullName(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" /></label><label className="block text-sm font-medium">Registration number<input required value={registrationNumber} onChange={(event) => setRegistrationNumber(event.target.value.toUpperCase())} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" /></label><label className="block text-sm font-medium">School<select required value={schoolId} onChange={(event) => { setSchoolId(event.target.value); setDepartmentId('') }} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal"><option value="">Choose school</option>{schools.map((school) => <option key={school.id} value={school.id}>{school.name}</option>)}</select></label><label className="block text-sm font-medium">Department<select required value={departmentId} disabled={!schoolId} onChange={(event) => setDepartmentId(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal disabled:opacity-50"><option value="">Choose department</option>{relevantDepartments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}</select></label><div className="flex justify-end gap-2 pt-2"><button type="button" onClick={() => setEditing(null)} className="rounded-full px-4 py-2 text-sm">Cancel</button><button disabled={isPending} className="rounded-full bg-slate-950 px-4 py-2 text-sm text-white">{isPending ? 'Saving…' : 'Save changes'}</button></div></div></form></div>}
  </section>
}
