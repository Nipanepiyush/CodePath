import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Circle, BookOpen, Clock, Target, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ProgressBar, CircularProgress } from '../components/ProgressBar';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import AdditionalResources from '../components/AdditionalResources';

export default function CourseDetails() {
  const { id } = useParams();
  const { user, completedLessonIds, enrollInCourse } = useAuth();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [selectedChapterSlug, setSelectedChapterSlug] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await api.get(`/courses/${id}`);
        if (active) {
          setCourse(data.course);
          setLessons(data.lessons || []);
          if (data.course?.chapters?.length) {
            setSelectedChapterSlug(data.course.chapters[0].slug);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <LoadingSkeleton rows={4} height={100} />;

  if (!course) {
    return (
      <div className="card">
        <h3>Course not found</h3>
        <Link to="/courses" className="btn btn-primary btn-sm">
          Back to Courses
        </Link>
      </div>
    );
  }

  const isEnrolled = (user?.enrolledCourses || []).some((cid) => String(cid) === String(course._id));
  const completedSet = new Set(completedLessonIds.map(String));
  const completedCount = lessons.filter((l) => completedSet.has(String(l._id))).length;
  const pct = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;
  const nextLesson = lessons.find((l) => !completedSet.has(String(l._id))) || lessons[0];

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      await enrollInCourse(course._id);
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <Link to="/courses" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }}>
        <ArrowLeft size={15} /> Back to Courses
      </Link>

      <section className="card" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center' }}>
        <div style={{ maxWidth: 680 }}>
          <div style={{ display: 'flex', gap: '0.45rem', marginBottom: '0.65rem', flexWrap: 'wrap' }}>
            <span className="badge badge-blue">{course.category}</span>
            <span className="badge badge-green">{course.difficulty}</span>
            <span className="badge badge-neutral">{course.duration}</span>
          </div>
          <h1 style={{ margin: '0 0 0.45rem', fontSize: '1.6rem' }}>{course.title}</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.94rem' }}>{course.description}</p>
        </div>

        <div style={{ minWidth: 260, display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <CircularProgress value={pct} size={62} />
            <div style={{ flex: 1 }}>
              <ProgressBar
                label="Course Progress"
                sublabel={`${completedCount}/${lessons.length}`}
                value={pct}
                size="sm"
                showPercentage={false}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.55rem' }}>
            {!isEnrolled ? (
              <button type="button" className="btn btn-primary" style={{ flex: 1 }} disabled={enrolling} onClick={handleEnroll}>
                {enrolling ? 'Enrolling...' : 'Enroll in Course'}
              </button>
            ) : (
              nextLesson && (
                <Link to={`/lessons/${nextLesson.slug || nextLesson._id}`} className="btn btn-primary" style={{ flex: 1 }}>
                  {completedCount > 0 ? 'Continue Learning' : 'Start Learning'} <ArrowRight size={15} />
                </Link>
              )
            )}
          </div>
        </div>
      </section>

      <section className="card">
        <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.02rem', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Target size={17} color="var(--primary)" /> Learning Objectives
        </h2>
        <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'grid', gap: '0.4rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          {(course.objectives || []).map((obj, idx) => (
            <li key={idx}>{obj}</li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2 style={{ margin: '0 0 1rem', fontSize: '1.02rem', display: 'flex', alignItems: 'center', gap: 6 }}>
          <BookOpen size={17} color="var(--primary)" /> Curriculum & Chapters
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {(course.chapters || []).map((ch, idx) => {
            const chapterLessons = lessons.filter((l) => l.chapterSlug === ch.slug);
            return (
              <div
                key={ch.slug}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                }}
              >
                <div style={{ background: 'var(--bg-main)', padding: '0.7rem 1rem', fontWeight: 700, fontSize: '0.9rem', borderBottom: '1px solid var(--border)' }}>
                  Chapter {idx + 1}: {ch.title}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {chapterLessons.map((lesson) => {
                    const done = completedSet.has(String(lesson._id));
                    return (
                      <Link
                        key={lesson._id}
                        to={`/lessons/${lesson.slug || lesson._id}`}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '0.7rem 1rem',
                          borderBottom: '1px solid var(--border)',
                          background: '#ffffff',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                          {done ? (
                            <CheckCircle2 size={17} color="var(--success)" />
                          ) : (
                            <Circle size={17} color="var(--text-muted)" />
                          )}
                          <span style={{ fontWeight: 500, fontSize: '0.88rem' }}>{lesson.title}</span>
                        </div>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Clock size={13} /> {lesson.duration}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {course.chapters?.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>Browse Chapter References</span>
            <select
              className="form-select"
              style={{ width: 'auto', minWidth: 240 }}
              value={selectedChapterSlug}
              onChange={(e) => setSelectedChapterSlug(e.target.value)}
              aria-label="Select chapter for resources"
            >
              {course.chapters.map((ch, idx) => (
                <option key={ch.slug} value={ch.slug}>
                  Chapter {idx + 1}: {ch.title}
                </option>
              ))}
            </select>
          </div>
          <AdditionalResources
            courseId={course._id}
            chapterId={selectedChapterSlug}
            chapterTitle={course.chapters.find((c) => c.slug === selectedChapterSlug)?.title}
          />
        </div>
      )}
    </div>
  );
}
