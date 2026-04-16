export interface ServiceConfig {
  name: string;
  color: string;
  showSupport: boolean;
  showAssignment: boolean;
  showQuestion: boolean;
  updatedAt?: string;
}

export interface Lecture {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  assignmentUrl?: string;
  orderIndex: number;
}

export interface Section {
  id: string;
  title: string;
  orderIndex: number;
  lectures: Lecture[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnailUrl?: string;
  updatedAt?: string;
  sections?: Section[];
}

export interface UserProgress {
  completedLectures: string[]; // lectureIds
  completedCourses: string[]; // courseIds
  lastVisited?: {
    courseId: string;
    lectureId: string;
  };
}

export interface BookmarkedCourse {
  courseId: string;
  bookmarkedAt: string;
}
