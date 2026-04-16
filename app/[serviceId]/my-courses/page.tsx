"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useService } from "@/contexts/ServiceContext";
import { fetchCourses, fetchBookmarks, fetchProgress } from "@/lib/firestore";
import { Course, BookmarkedCourse, UserProgress } from "@/lib/types";

export default function MyCoursesPage() {
  const params = useParams();
  const serviceId = params.serviceId as string;
  const { user } = useAuth();
  const { themeColor } = useService();
  const [courses, setCourses] = useState<Course[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkedCourse[]>([]);
  const [progress, setProgress] = useState<UserProgress>({ completedLectures: [], completedCourses: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      fetchCourses(serviceId),
      fetchBookmarks(serviceId, user.uid),
      fetchProgress(serviceId, user.uid),
    ]).then(([c, b, p]) => { setCourses(c); setBookmarks(b); setProgress(p); })
      .finally(() => setLoading(false));
  }, [serviceId, user]);

  const bookmarkedCourses = courses.filter(c => bookmarks.some(b => b.courseId === c.id));

  return (
    <div className="page-content">
      <div className="section-block fade-up">
        <div className="section-block__head">
          <span className="section-block__title">マイ講座</span>
          <span style={{ fontSize: 13, color: "var(--text-muted)" }}>
            {bookmarkedCourses.length} コース
          </span>
        </div>

        {loading ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
            {[1,2,3].map(i => <div key={i} className="shimmer" style={{ height: 220, borderRadius: 16 }} />)}
          </div>
        ) : bookmarkedCourses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">☆</div>
            <p className="empty-state__text">お気に入り登録した講座がまだありません</p>
            <Link
              href={`/${serviceId}/courses`}
              className="btn-primary"
              style={{ background: themeColor, display: "inline-flex", width: "auto", padding: "10px 22px", borderRadius: 10, textDecoration: "none", fontSize: 14 }}
            >
              コース一覧を見る
            </Link>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
            {bookmarkedCourses.map((course, i) => {
              const done = progress.completedCourses.includes(course.id);
              return (
                <Link
                  key={course.id}
                  href={`/${serviceId}/courses/${course.id}`}
                  className={`my-course-card fade-up fade-up-${Math.min(i+1,5)}`}
                >
                  <div className="my-course-card__thumb">
                    {course.thumbnailUrl ? (
                      <img src={course.thumbnailUrl} alt={course.title} />
                    ) : (
                      <div
                        className="my-course-card__thumb-bg"
                        style={{ background: `linear-gradient(135deg, ${themeColor}28, var(--bg-hover))` }}
                      >
                        {course.title[0]}
                      </div>
                    )}
                    <span className="star-badge">★ お気に入り</span>
                    {done && (
                      <span className="done-badge" style={{ background: themeColor }}>✓ 修了</span>
                    )}
                  </div>
                  <div className="my-course-card__body">
                    <div className="my-course-card__title">{course.title}</div>
                    {course.description && (
                      <div className="my-course-card__desc">{course.description}</div>
                    )}
                    <div className="my-course-card__cta" style={{ color: themeColor }}>
                      続きを見る <span>→</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
