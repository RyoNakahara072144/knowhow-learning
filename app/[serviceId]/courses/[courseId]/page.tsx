"use client";
import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useService } from "@/contexts/ServiceContext";
import {
  fetchCourse, fetchProgress, markLectureComplete,
  saveLastVisited, toggleBookmark, fetchBookmarks,
} from "@/lib/firestore";
import { Course, Lecture, UserProgress, BookmarkedCourse } from "@/lib/types";
import SupportFAB from "@/components/SupportFAB";

export default function CourseDetailPage() {
  const params = useParams();
  const serviceId = params.serviceId as string;
  const courseId = params.courseId as string;
  const { user } = useAuth();
  const { themeColor } = useService();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeLecture, setActiveLecture] = useState<Lecture | null>(null);
  const [progress, setProgress] = useState<UserProgress>({ completedLectures: [], completedCourses: [] });
  const [bookmarks, setBookmarks] = useState<BookmarkedCourse[]>([]);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    Promise.all([
      fetchCourse(serviceId, courseId),
      user ? fetchProgress(serviceId, user.uid) : Promise.resolve({ completedLectures: [], completedCourses: [] } as UserProgress),
      user ? fetchBookmarks(serviceId, user.uid) : Promise.resolve([]),
    ]).then(([c, p, b]) => {
      setCourse(c); setProgress(p); setBookmarks(b);
      if (c?.sections?.length) {
        const openMap: Record<string, boolean> = {};
        c.sections.forEach((s, i) => { openMap[s.id] = i === 0; });
        setOpenSections(openMap);
        const allLecs = c.sections.flatMap(s => s.lectures);
        const lastId = p.lastVisited?.lectureId;
        const last = lastId ? allLecs.find(l => l.id === lastId) : null;
        setActiveLecture(last ?? c.sections[0]?.lectures?.[0] ?? null);
      }
    }).finally(() => setLoading(false));
  }, [serviceId, courseId, user]);

  const selectLecture = async (lec: Lecture) => {
    setActiveLecture(lec);
    setMobileSidebar(false);
    if (user) await saveLastVisited(serviceId, user.uid, courseId, lec.id);
  };

  const handleComplete = async () => {
    if (!activeLecture || !user || !course) return;
    const allLecs = course.sections?.flatMap(s => s.lectures) ?? [];
    await markLectureComplete(serviceId, user.uid, activeLecture.id, courseId, allLecs.length, progress);
    setProgress(prev => ({ ...prev, completedLectures: [...new Set([...prev.completedLectures, activeLecture.id])] }));
    const idx = allLecs.findIndex(l => l.id === activeLecture.id);
    if (idx < allLecs.length - 1) selectLecture(allLecs[idx + 1]);
  };

  const handleBookmark = async () => {
    if (!user) return;
    setBookmarks(await toggleBookmark(serviceId, user.uid, courseId, bookmarks));
  };

  const isCompleted = (id: string) => progress.completedLectures.includes(id);
  const isBookmarked = bookmarks.some(b => b.courseId === courseId);
  const allLectures = course?.sections?.flatMap(s => s.lectures) ?? [];
  const completedCount = allLectures.filter(l => isCompleted(l.id)).length;
  const totalCount = allLectures.length;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  if (loading) {
    return (
      <div className="page-loader">
        <div className="page-loader__ring" style={{ borderTopColor: themeColor }} />
        <span className="page-loader__text">講座を読み込み中...</span>
      </div>
    );
  }

  if (!course) {
    return <div className="page-content"><div className="empty-state"><div className="empty-state__icon">🔍</div><p className="empty-state__text">コースが見つかりません</p></div></div>;
  }

  const SidebarInner = () => (
    <>
      <div className="sidebar__head">
        <div className="sidebar__course-title">{course.title}</div>
        <div className="sidebar__progress-bar">
          <div className="sidebar__progress-fill" style={{ width: `${pct}%`, background: themeColor }} />
        </div>
        <div className="sidebar__progress-label">
          <span>{completedCount}/{totalCount} 完了</span>
          <span style={{ color: themeColor }}>{pct}%</span>
        </div>
      </div>
      <div className="sidebar__nav">
        {course.sections?.map((section) => (
          <div key={section.id}>
            <button
              className="sidebar__section-btn"
              onClick={() => setOpenSections(p => ({ ...p, [section.id]: !p[section.id] }))}
            >
              <span className="sidebar__section-title">{section.title}</span>
              <span className={`sidebar__section-chevron ${openSections[section.id] ? "sidebar__section-chevron--open" : ""}`}>▼</span>
            </button>
            {openSections[section.id] && section.lectures.map((lec) => {
              const active = activeLecture?.id === lec.id;
              const done = isCompleted(lec.id);
              return (
                <button
                  key={lec.id}
                  className={`sidebar__lecture-btn ${active ? "sidebar__lecture-btn--active" : ""}`}
                  onClick={() => selectLecture(lec)}
                >
                  {active && (
                    <span
                      className="sidebar__lecture-btn--active"
                      style={{ position: "absolute", left: 0, top: "10%", bottom: "10%", width: 2, borderRadius: 99, background: themeColor }}
                    />
                  )}
                  <span
                    className={`sidebar__lecture-check ${done ? "sidebar__lecture-check--done" : ""}`}
                    style={done ? { background: themeColor } : {}}
                  >
                    {done && "✓"}
                  </span>
                  <span className="sidebar__lecture-title" style={active ? { color: themeColor } : {}}>
                    {lec.title}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );

  return (
    <div className="course-layout">
      {/* Desktop sidebar */}
      <aside className="course-sidebar">
        <SidebarInner />
      </aside>

      {/* Mobile sidebar */}
      {mobileSidebar && (
        <>
          <div className="mobile-sidebar-overlay" onClick={() => setMobileSidebar(false)} />
          <div className={`mobile-sidebar mobile-sidebar--open`}>
            <div className="mobile-sidebar__head">
              <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>目次</span>
              <button onClick={() => setMobileSidebar(false)} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: 18 }}>✕</button>
            </div>
            <SidebarInner />
          </div>
        </>
      )}

      {/* Main */}
      <main className="course-main">
        <div className="course-main__inner">
          <button className="mobile-menu-btn" onClick={() => setMobileSidebar(true)}>
            ☰ 目次を開く
          </button>

          {activeLecture ? (
            <div className="fade-up">
              <div className="lecture-header">
                <h1 className="lecture-title">{activeLecture.title}</h1>
                <button
                  className={`bookmark-btn ${isBookmarked ? "bookmark-btn--active" : ""}`}
                  onClick={handleBookmark}
                >
                  {isBookmarked ? "★" : "☆"}
                  <span>{isBookmarked ? "お気に入り済み" : "お気に入り"}</span>
                </button>
              </div>

              <div className="video-wrap">
                {activeLecture.videoUrl ? (
                  activeLecture.videoUrl.includes("youtube") || activeLecture.videoUrl.includes("youtu.be") ? (
                    <iframe
                      src={activeLecture.videoUrl
                        .replace("watch?v=", "embed/")
                        .replace("youtu.be/", "youtube.com/embed/")}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                      <video ref={videoRef} src={activeLecture.videoUrl} controls onEnded={handleComplete} controlsList="nodownload" />
                  )
                ) : (
                  <div className="video-placeholder">
                    <div className="video-placeholder__icon">▶</div>
                    <p className="video-placeholder__text">動画URLが設定されていません</p>
                  </div>
                )}
              </div>

              {activeLecture.description && (
                <p className="lecture-desc">{activeLecture.description}</p>
              )}

              <div className="lecture-actions">
                <button
                  className="btn-complete"
                  onClick={handleComplete}
                  disabled={isCompleted(activeLecture.id)}
                  style={{ background: themeColor }}
                >
                  {isCompleted(activeLecture.id) ? "✓ 完了済み" : "完了にする"}
                </button>
                {activeLecture.assignmentUrl && (
                  <a href={activeLecture.assignmentUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">
                    📝 課題を見る
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state__icon">▶</div>
              <p className="empty-state__text">左のメニューから講座を選択してください</p>
            </div>
          )}
        </div>
      </main>

      <SupportFAB />
    </div>
  );
}
