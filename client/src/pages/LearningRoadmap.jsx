import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, Unlock, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LearningRoadmap() {
  const { completedLessonIds } = useAuth();
  const [courses, setCourses] = useState([]);
  const [selectedCourseSlug, setSelectedCourseSlug] = useState('java');
  const [courseDetail, setCourseDetail] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/courses')
      .then(({ data }) => {
        setCourses(data.courses || []);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedCourseSlug) return;
    api.get(`/courses/${selectedCourseSlug}`).then(({ data }) => {
      setCourseDetail(data.course);
      setLessons(data.lessons || []);
    });
  }, [selectedCourseSlug]);

  const completedSet = new Set(completedLessonIds.map(String));

  const isChapterDone = (chapter) => {
    const chLessons = lessons.filter((l) => l.chapterSlug === chapter.slug);
    return chLessons.length > 0 && chLessons.every((l) => completedSet.has(String(l._id)));
  };

  const isChapterUnlocked = (chapter) => {
    if (!chapter.prerequisiteSlug || !courseDetail) return true;
    const prereq = courseDetail.chapters.find((c) => c.slug === chapter.prerequisiteSlug);
    return prereq ? isChapterDone(prereq) : true;
  };

  if (loading) return <div className="card">Loading roadmap...</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="welcome-banner" style={{ marginBottom: 0 }}>
        <div>
          <h2>Learning Roadmap</h2>
          <p>Follow a structured, prerequisite-based path from fundamentals to mastery.</p>
        </div>
        <select
          className="form-select"
          style={{ width: 'auto', minWidth: 220 }}
          value={selectedCourseSlug}
          onChange={(e) => setSelectedCourseSlug(e.target.value)}
          aria-label="Select course roadmap"
        >
          {courses.map((c) => (
            <option key={c._id} value={c.slug}>
              {c.title} Roadmap
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {(courseDetail?.chapters || []).map((chapter, idx) => {
          const done = isChapterDone(chapter);
          const unlocked = isChapterUnlocked(chapter);
          const chLessons = lessons.filter((l) => l.chapterSlug === chapter.slug);

          return (
            <section
              key={chapter.slug}
              className="card"
              style={{
                borderLeft: `4px solid ${done ? 'var(--success-600)' : unlocked ? 'var(--primary-600)' : 'var(--border-strong)'}`,
                opacity: unlocked ? 1 : 0.8,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      background: done ? 'var(--success-600)' : unlocked ? 'var(--primary-600)' : '#94a3b8',
                      color: '#fff',
                      display: 'grid',
                      placeItems: 'center',
                      fontWeight: 700,
                      fontSize: '0.9rem',
                    }}
                  >
                    {idx + 1}
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-navy)' }}>
                      {chapter.title}
                    </h3>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {chapter.prerequisiteSlug ? 'Requires previous chapter completion' : 'Starting module'}
                    </span>
                  </div>
                </div>

                <span className={`badge ${done ? 'badge-green' : unlocked ? 'badge-blue' : 'badge-amber'}`}>
                  {done ? (
                    <>
                      <CheckCircle2 size={14} /> Completed
                    </>
                  ) : unlocked ? (
                    <>
                      <Unlock size={14} /> Unlocked
                    </>
                  ) : (
                    <>
                      <Lock size={14} /> Prerequisite Pending
                    </>
                  )}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {chLessons.map((lesson) => {
                  const lessonDone = completedSet.has(String(lesson._id));
                  return (
                    <div
                      key={lesson._id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.65rem 0.85rem',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--bg-subtle)',
                        border: '1px solid var(--border-color)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <CheckCircle2
                          size={16}
                          color={lessonDone ? 'var(--success-600)' : '#cbd5e1'}
                        />
                        <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>{lesson.title}</span>
                      </div>
                      <Link to={`/lessons/${lesson.slug || lesson._id}`} className="btn btn-sm btn-ghost">
                        {lessonDone ? 'Review' : 'Start'} <ArrowRight size={14} />
                      </Link>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
