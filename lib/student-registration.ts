export const SCHOOL_DEPARTMENTS = {
  'School of Education': ['Educational Foundations', 'Early Childhood Care Education', 'Primary Education Studies'],
  'School of Secondary Education (Arts and Social Sciences)': ['Arabic Education', 'English Education', 'Islamic Studies Education', 'Social Studies Education'],
  'School of Secondary Education (Sciences)': ['Biology Education', 'Chemistry Education', 'Computer Science Education', 'Mathematics Education', 'Physics Education'],
  'School of Vocational and Technical Education': ['Agricultural Education', 'Business Education', 'Fine and Applied Arts Education', 'Home Economics Education', 'Technical Education'],
} as const

export type School = keyof typeof SCHOOL_DEPARTMENTS

export function normalizeRegistrationNumber(value: string) {
  return value.trim().replace(/\s+/g, '').toUpperCase()
}

// Firebase Authentication requires an email. This internal identifier lets
// students sign in with their registration number while their contact email
// remains optional and is stored separately in their profile.
export function registrationAuthEmail(registrationNumber: string) {
  const encoded = Array.from(normalizeRegistrationNumber(registrationNumber), (character) => character.charCodeAt(0).toString(16)).join('-')
  return `student-${encoded}@accounts.dce-fcetbichi.local`
}

export function loginAuthEmail(identifier: string) {
  const trimmed = identifier.trim()
  return trimmed.includes('@') ? trimmed.toLowerCase() : registrationAuthEmail(trimmed)
}
