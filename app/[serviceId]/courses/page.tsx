"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useService } from "@/contexts/ServiceContext";
import { fetchCourses } from "@/lib/firestore";
import { Course } from "@/lib/types";

export default function CoursesPage() {
  const params = useParams();
  const serviceId = params.serviceId as string;
  const { themeColor } = useService();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState(true);

  useEffect(() => {
    fetchCourses(serviceId).then(setCourses).finally(() => setLoading(false));
  }, [serviceId]);

  return (
    <div className="page-content">
      {banner && (
        <div className="announcement fade-up">
          <span>📢 <strong style={{ color: "var(--text-primary)" }}>お知らせ</strong>　新しいコースが追加されました。ぜひチェックしてください！</span>
          <button className="announcement__close" onClick={() => setBanner(false)}>✕</button>
        </div>
      )}

      <div className="section-block fade-up">
        <div className="section-block__head">
          <span className="section-block__title">コースを選ぶ</span>
          <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{courses.length} コース</span>
        </div>

        {loading ? (
          <div className="course-grid">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} style={{ borderRadius: 16, overflow: "hidden", border: "1px solid var(--border)" }}>
                <div className="shimmer" style={{ aspectRatio: "16/9" }} />
                <div style={{ padding: "14px 16px 16px", background: "var(--bg-card)" }}>
                  <div className="shimmer" style={{ height: 14, borderRadius: 6, marginBottom: 8 }} />
                  <div className="shimmer" style={{ height: 12, borderRadius: 6, width: "70%" }} />
                </div>
              </div>
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">📚</div>
            <p className="empty-state__text">まだコースがありません</p>
          </div>
        ) : (
          <div className="course-grid">
            {courses.map((course, i) => (
              <Link
                key={course.id}
                href={`/${serviceId}/courses/${course.id}`}
                className={`card fade-up fade-up-${Math.min(i + 1, 5)}`}
                style={{ textDecoration: "none" }}
              >
                <div className="card__thumb">
                  {course.thumbnailUrl ? (
                    <img src={course.thumbnailUrl} alt={course.title} />
                  ) : (
                    <div
                      className="card__thumb-placeholder"
                      style={{ background: `linear-gradient(135deg, ${themeColor}22, var(--bg-hover))` }}
                    >
                      {course.title[0]}
                    </div>
                  )}
                </div>
                <div className="card__body">
                  <div className="card__title">{course.title}</div>
                  {course.description && (
                    <div className="card__desc">{course.description}</div>
                  )}
                  <div className="card__meta">
                    <span
                      className="card__tag"
                      style={{ background: `${themeColor}18`, color: themeColor }}
                    >
                      視聴する →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
