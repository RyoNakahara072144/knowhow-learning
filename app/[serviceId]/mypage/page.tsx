"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useService } from "@/contexts/ServiceContext";
import { fetchCourses, fetchProgress } from "@/lib/firestore";
import { Course, UserProgress } from "@/lib/types";

export default function MyPage() {
  const params = useParams();
  const serviceId = params.serviceId as string;
  const { user, signOut } = useAuth();
  const { themeColor, service } = useService();
  const [courses, setCourses] = useState<Course[]>([]);
  const [progress, setProgress] = useState<UserProgress>({ completedLectures: [], completedCourses: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([fetchCourses(serviceId), fetchProgress(serviceId, user.uid)])
      .then(([c, p]) => { setCourses(c); setProgress(p); })
      .finally(() => setLoading(false));
  }, [serviceId, user]);

  const completedCourses = progress.completedCourses.length;
  const completedLectures = progress.completedLectures.length;
  const inProgress = courses.filter(c => !progress.completedCourses.includes(c.id)).slice(0, 3);
  const completedList = courses.filter(c => progress.completedCourses.includes(c.id));

  return (
    <div className="page-content" style={{ maxWidth: 760 }}>
      {/* User card */}
      <div className="user-card fade-up">
        <div className="user-card__avatar" style={{ background: themeColor, boxShadow: `0 0 24px ${themeColor}44` }}>
          {user?.email?.[0]?.toUpperCase() ?? "U"}
        </div>
        <div>
          <div className="user-card__name">{user?.email}</div>
          <div className="user-card__role">{service?.name} 受講生</div>
        </div>
        <button className="user-card__signout" onClick={signOut}>ログアウト</button>
      </div>

      {/* Stats */}
      <div className="section-block fade-up fade-up-1">
        <div className="section-block__title" style={{ marginBottom: 14 }}>学習記録</div>
        <div className="mypage-grid">
          {loading ? (
            <>
              <div className="shimmer" style={{ height: 110, borderRadius: 16 }} />
              <div className="shimmer" style={{ height: 110, borderRadius: 16 }} />
            </>
          ) : (
            <>
              <div className="stat-card">
                <div className="stat-card__num" style={{ color: themeColor }}>{completedCourses}</div>
                <div className="stat-card__label">修了コース数</div>
              </div>
              <div className="stat-card">
                <div className="stat-card__num" style={{ color: themeColor }}>{completedLectures}</div>
                <div className="stat-card__label">学習済み講座数</div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* In progress */}
      <div className="section-block fade-up fade-up-2">
        <div className="section-block__title" style={{ marginBottom: 14 }}>学習の進捗</div>
        {loading ? (
          <div className="progress-course-grid">
            {[1,2,3].map(i => <div key={i} className="shimmer" style={{ height: 160, borderRadius: 14 }} />)}
          </div>
        ) : inProgress.length === 0 ? (
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 14, padding: "32px 20px", textAlign: "center" }}>
            <p style={{ fontSize: 13, color: "var(--text-muted)" }}>受講中のコースがありません</p>
          </div>
        ) : (
          <div className="progress-course-grid">
            {inProgress.map((course, i) => (
              <Link key={course.id} href={`/${serviceId}/courses/${course.id}`} className="progress-card">
                <div className="progress-card__thumb">
                  {course.thumbnailUrl ? (
                    <img src={course.thumbnailUrl} alt={course.title} />
                  ) : (
                    <div
                      className="progress-card__thumb-bg"
                      style={{ background: `linear-gradient(135deg, ${themeColor}22, var(--bg-hover))` }}
                    >
                      {course.title[0]}
                    </div>
                  )}
                </div>
                <div className="progress-card__body">
                  <div className="progress-card__title">{course.title}</div>
                  <div className="progress-bar">
                    <div className="progress-bar__fill" style={{ width: "0%", background: themeColor }} />
                  </div>
                  <div className="progress-bar__label">0%</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Completed */}
      {!loading && completedList.length > 0 && (
        <div className="section-block fade-up fade-up-3">
          <div className="section-block__title" style={{ marginBottom: 14 }}>修了したコース</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {completedList.map(course => (
              <Link
                key={course.id}
                href={`/${serviceId}/courses/${course.id}`}
                style={{
                  display: "flex", alignItems: "center", gap: 14,
                  background: "var(--bg-card)", border: "1px solid var(--border)",
                  borderRadius: 12, padding: "14px 18px",
                  textDecoration: "none",
                  transition: "border-color 0.15s, background 0.15s",
                }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = "var(--border-mid)")}
                onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--border)")}
              >
                <div style={{
                  width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                  background: themeColor, display: "flex", alignItems: "center",
                  justifyContent: "center", color: "#fff", fontSize: 13, fontWeight: 700,
                }}>
                  ✓
                </div>
                <span style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)", letterSpacing: "-0.01em" }}>
                  {course.title}
                </span>
                <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--text-muted)" }}>→</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
