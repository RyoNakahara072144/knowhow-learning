import {
  doc,
  getDoc,
  collection,
  getDocs,
  setDoc,
  updateDoc,
  arrayUnion,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "./firebase";
import {
  ServiceConfig,
  Course,
  Section,
  Lecture,
  UserProgress,
  BookmarkedCourse,
} from "./types";

// ── Service ──────────────────────────────────────────────
export async function fetchService(
  serviceId: string
): Promise<ServiceConfig | null> {
  const snap = await getDoc(doc(db, "services", serviceId));
  return snap.exists() ? (snap.data() as ServiceConfig) : null;
}

// ── Courses ───────────────────────────────────────────────
export async function fetchCourses(serviceId: string): Promise<Course[]> {
  const q = query(
    collection(db, "services", serviceId, "courses"),
    orderBy("updatedAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Course));
}

export async function fetchCourse(
  serviceId: string,
  courseId: string
): Promise<Course | null> {
  const snap = await getDoc(
    doc(db, "services", serviceId, "courses", courseId)
  );
  if (!snap.exists()) return null;
  const course = { id: snap.id, ...snap.data() } as Course;

  // fetch sections
  const sectionsSnap = await getDocs(
    query(
      collection(db, "services", serviceId, "courses", courseId, "sections"),
      orderBy("orderIndex")
    )
  );

  const sections: Section[] = await Promise.all(
    sectionsSnap.docs.map(async (sDoc) => {
      const lecturesSnap = await getDocs(
        query(
          collection(
            db,
            "services",
            serviceId,
            "courses",
            courseId,
            "sections",
            sDoc.id,
            "lectures"
          ),
          orderBy("orderIndex")
        )
      );
      const lectures: Lecture[] = lecturesSnap.docs.map((lDoc) => ({
        id: lDoc.id,
        ...lDoc.data(),
      })) as Lecture[];
      return {
        id: sDoc.id,
        ...sDoc.data(),
        lectures,
      } as Section;
    })
  );

  course.sections = sections;
  return course;
}

// ── Progress ──────────────────────────────────────────────
export async function fetchProgress(
  serviceId: string,
  userId: string
): Promise<UserProgress> {
  const snap = await getDoc(
    doc(db, "services", serviceId, "users", userId, "progress", "main")
  );
  if (!snap.exists())
    return { completedLectures: [], completedCourses: [] };
  return snap.data() as UserProgress;
}

export async function markLectureComplete(
  serviceId: string,
  userId: string,
  lectureId: string,
  courseId: string,
  totalLectures: number,
  progress: UserProgress
): Promise<void> {
  const ref = doc(
    db,
    "services",
    serviceId,
    "users",
    userId,
    "progress",
    "main"
  );
  const updatedCompleted = [...new Set([...progress.completedLectures, lectureId])];
  const isCourseComplete =
    updatedCompleted.filter((id) =>
      progress.completedLectures.includes(id)
    ).length >= totalLectures - 1;

  await setDoc(
    ref,
    {
      completedLectures: arrayUnion(lectureId),
      lastVisited: { courseId, lectureId },
      ...(isCourseComplete
        ? { completedCourses: arrayUnion(courseId) }
        : {}),
    },
    { merge: true }
  );
}

export async function saveLastVisited(
  serviceId: string,
  userId: string,
  courseId: string,
  lectureId: string
): Promise<void> {
  const ref = doc(
    db,
    "services",
    serviceId,
    "users",
    userId,
    "progress",
    "main"
  );
  await setDoc(ref, { lastVisited: { courseId, lectureId } }, { merge: true });
}

// ── Bookmarks ─────────────────────────────────────────────
export async function fetchBookmarks(
  serviceId: string,
  userId: string
): Promise<BookmarkedCourse[]> {
  const snap = await getDoc(
    doc(db, "services", serviceId, "users", userId, "bookmarks", "main")
  );
  if (!snap.exists()) return [];
  return (snap.data()?.courses as BookmarkedCourse[]) ?? [];
}

export async function toggleBookmark(
  serviceId: string,
  userId: string,
  courseId: string,
  bookmarks: BookmarkedCourse[]
): Promise<BookmarkedCourse[]> {
  const ref = doc(
    db,
    "services",
    serviceId,
    "users",
    userId,
    "bookmarks",
    "main"
  );
  const exists = bookmarks.some((b) => b.courseId === courseId);
  const updated = exists
    ? bookmarks.filter((b) => b.courseId !== courseId)
    : [
        ...bookmarks,
        { courseId, bookmarkedAt: new Date().toISOString() },
      ];
  await setDoc(ref, { courses: updated }, { merge: true });
  return updated;
}
