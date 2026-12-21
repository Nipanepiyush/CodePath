import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, Unlock, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';
import { ProgressBar } from '../components/ProgressBar';
import { LoadingSkeleton } from '../components/LoadingSkeleton';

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
  const totalLessons = lessons.length;
  const completedCount = lessons.filter((l) => completedSet.has(String(l._id))).length;
  const overallPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const isChapterDone = (chapter) => {
    const chLessons = lessons.filter((l) => l.chapterSlug === chapter.slug);
    return chLessons.length > 0 && chLessons.every((l) => completedSet.has(String(l._id)));
  };

  const isChapterUnlocked = (chapter) => {
    if (!chapter.prerequisiteSlug || !courseDetail) return true;
    const prereq = courseDetail.chapters.find((c) => c.slug === chapter.prerequisiteSlug);
    return prereq ? isChapterDone(prereq) : true;
  };

  if (loading) return <LoadingSkeleton rows={4} height={96} />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <PageHeader
        title="Learning Roadmap"
        subtitle="Follow a prerequisite-based sequence from core syntax to mastery."
        actions={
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
        }
      />

      <div className="card">
        <ProgressBar
          label={`${courseDetail?.title || ''} Roadmap Progress`}
          sublabel={`${completedCount} of ${totalLessons} lessons completed`}
          value={overallPct}
          size="lg"
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
        {(courseDetail?.chapters || []).map((chapter, idx) => {
          const done = isChapterDone(chapter);
          const unlocked = isChapterUnlocked(chapter);
          const chLessons = lessons.filter((l) => l.chapterSlug === chapter.slug);

          return (
            <section
              key={chapter.slug}
              className="card"
              style={{
                borderLeft: `3px solid ${done ? 'var(--success)' : unlocked ? 'var(--primary)' : 'var(--border-strong)'}`,
                opacity: unlocked ? 1 : 0.85,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                  <div
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: '50%',
                      background: done ? 'var(--success)' : unlocked ? 'var(--primary)' : 'var(--text-muted)',
                      color: '#fff',
                      display: 'grid',
                      placeItems: 'center',
                      fontWeight: 700,
                      fontSize: '0.82rem',
                    }}
                  >
                    {idx + 1}
                  </div>
                  <div>
                    <h2 style={{ margin: 0, fontSize: '1rem' }}>{chapter.title}</h2>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      {chapter.prerequisiteSlug ? 'Requires previous chapter completion' : 'Starting module'}
                    </span>
                  </div>
                </div>

                <span className={`badge ${done ? 'badge-green' : unlocked ? 'badge-blue' : 'badge-amber'}`}>
                  {done ? (
                    <>
                      <CheckCircle2 size={13} /> Completed
                    </>
                  ) : unlocked ? (
                    <>
                      <Unlock size={13} /> Unlocked
                    </>
                  ) : (
                    <>
                      <Lock size={13} /> Prerequisite Pending
                    </>
                  )}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {chLessons.map((lesson) => {
                  const lessonDone = completedSet.has(String(lesson._id));
                  return (
                    <div
                      key={lesson._id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.6rem 0.8rem',
                        borderRadius: 'var(--radius-xs)',
                        background: 'var(--bg-main)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                        <CheckCircle2 size={15} color={lessonDone ? 'var(--success)' : 'var(--text-muted)'} />
                        <span style={{ fontWeight: 500, fontSize: '0.88rem' }}>{lesson.title}</span>
                      </div>
                      <Link to={`/lessons/${lesson.slug || lesson._id}`} className="btn btn-sm btn-ghost">
                        {lessonDone ? 'Review' : 'Start'} <ArrowRight size={13} />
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
