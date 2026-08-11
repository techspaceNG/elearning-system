import { adminDb } from '@/lib/firebase/admin'

type CourseRecord = { id: string; [key: string]: unknown }

/**
 * Enrollment is the source of truth for student access.  Each document in
 * `enrollments` must contain both `studentId` and `courseId`.
 */
export async function getEnrolledCourseIds(studentId: string): Promise<string[]> {
  if (!studentId) return []

  const snapshot = await adminDb.collection('enrollments').where('studentId', '==', studentId).get()
  const acceptedIds = snapshot.docs.filter((doc) => doc.data().status !== 'pending').map((doc) => doc.data().courseId)
  return [...new Set(acceptedIds.filter((courseId): courseId is string => typeof courseId === 'string' && courseId.length > 0))]
}

export async function getEnrolledCourses(studentId: string): Promise<CourseRecord[]> {
  const courseIds = await getEnrolledCourseIds(studentId)
  if (courseIds.length === 0) return []

  const snapshots = await adminDb.getAll(...courseIds.map((courseId) => adminDb.collection('courses').doc(courseId)))
  return snapshots.filter((doc) => doc.exists).map((doc) => ({ id: doc.id, ...doc.data() }))
}

/** Fetch only documents belonging to a student's enrolled courses. */
export async function getEnrolledCourseContent(
  collectionName: 'assignments' | 'materials' | 'announcements',
  courseIds: string[],
  limit = 20,
): Promise<CourseRecord[]> {
  if (courseIds.length === 0 || limit <= 0) return []

  // Firestore `in` queries have a finite operand limit. Chunking keeps this
  // reliable as a student's course load grows.
  const chunks = Array.from({ length: Math.ceil(courseIds.length / 10) }, (_, index) => courseIds.slice(index * 10, index * 10 + 10))
  const snapshots = await Promise.all(chunks.map((courseIdChunk) =>
    adminDb.collection(collectionName).where('courseId', 'in', courseIdChunk).get(),
  ))

  return snapshots.flatMap((snapshot) => snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))).slice(0, limit)
}
