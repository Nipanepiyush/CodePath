import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Copy,
  Check,
  Lightbulb,
  Terminal,
  HelpCircle,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ProgressBar } from '../components/ProgressBar';
import { LoadingSkeleton } from '../components/LoadingSkeleton';

export default function LessonDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { completedLessonIds, completeLesson } = useAuth();
  const [lesson, setLesson] = useState(null);
  const [courseLessons, setCourseLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSelectedAnswers({});
    (async () => {
      try {
        const { data } = await api.get(`/lessons/${id}`);
        if (!active) return;
        setLesson(data.lesson);
        if (data.lesson?.course?.slug || data.lesson?.course?._id) {
          const courseId = data.lesson.course.slug || data.lesson.course._id;
          const lessonsRes = await api.get(`/courses/${courseId}/lessons`);
          if (active) setCourseLessons(lessonsRes.data.lessons || []);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <LoadingSkeleton rows={5} height={90} />;

  if (!lesson) {
    return (
      <div className="card">
        <h3>Lesson not found</h3>
        <Link to="/courses" className="btn btn-primary btn-sm">
          Browse Courses
        </Link>
      </div>
    );
  }

  const completedSet = new Set(completedLessonIds.map(String));
  const isCompleted = completedSet.has(String(lesson._id));
  const completedInCourse = courseLessons.filter((l) => completedSet.has(String(l._id))).length;
  const coursePct = courseLessons.length > 0 ? Math.round((completedInCourse / courseLessons.length) * 100) : 0;

  const currentIndex = courseLessons.findIndex((l) => String(l._id) === String(lesson._id));
  const prevLesson = currentIndex > 0 ? courseLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex >= 0 && currentIndex < courseLessons.length - 1 ? courseLessons[currentIndex + 1] : null;

  const handleComplete = async () => {
    if (isCompleted) return;
    setSaving(true);
    try {
      await completeLesson(lesson._id);
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(lesson.codeExample || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <Link to={`/courses/${lesson.course?.slug || lesson.course?._id || ''}`} className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} /> Back to {lesson.course?.title || 'Course'}
        </Link>

        <button
          type="button"
          className={`btn btn-sm ${isCompleted ? 'btn-secondary' : 'btn-primary'}`}
          disabled={isCompleted || saving}
          onClick={handleComplete}
        >
          <CheckCircle2 size={15} color={isCompleted ? 'var(--success)' : '#fff'} />
          {isCompleted ? 'Completed' : saving ? 'Saving...' : 'Mark as Completed'}
        </button>
      </div>

      <div className="lesson-layout">
        {/* Left Chapter / Lesson Sidebar */}
        <aside className="card" style={{ padding: '1rem', position: 'sticky', top: 82 }}>
          <div style={{ marginBottom: '0.85rem' }}>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.45rem' }}>
              {lesson.course?.title} Lessons
            </div>
            <ProgressBar
              label="Course Progress"
              sublabel={`${completedInCourse}/${courseLessons.length}`}
              value={coursePct}
              size="sm"
              showMilestones={false}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', maxHeight: 420, overflowY: 'auto' }}>
            {courseLessons.map((item) => {
              const active = String(item._id) === String(lesson._id);
              const done = completedSet.has(String(item._id));
              return (
                <Link
                  key={item._id}
                  to={`/lessons/${item.slug || item._id}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.48rem 0.6rem',
                    borderRadius: 'var(--radius-xs)',
                    fontSize: '0.82rem',
                    fontWeight: active ? 600 : 400,
                    background: active ? 'var(--primary-light)' : 'transparent',
                    color: active ? 'var(--primary)' : 'var(--text-primary)',
                  }}
                >
                  {done ? (
                    <CheckCircle2 size={14} color="var(--success)" style={{ flexShrink: 0 }} />
                  ) : (
                    <Circle size={14} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                  )}
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.title}
                  </span>
                </Link>
              );
            })}
          </div>
        </aside>

        {/* Center Lesson Content */}
        <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <span className="badge badge-blue" style={{ marginBottom: '0.5rem' }}>
              {lesson.course?.title} · {lesson.chapterTitle}
            </span>
            <h1 style={{ margin: '0 0 0.5rem', fontSize: '1.5rem' }}>{lesson.title}</h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.65 }}>
              {lesson.explanation}
            </p>
          </div>

          <section>
            <h2 style={{ margin: '0 0 0.4rem', fontSize: '0.98rem' }}>Syntax</h2>
            <pre className="code-block" style={{ margin: 0 }}>{lesson.syntax}</pre>
          </section>

          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: '0.98rem' }}>Code Example</h2>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleCopy}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="code-block">{lesson.codeExample}</pre>
          </section>

          <section>
            <h2 style={{ margin: '0 0 0.4rem', fontSize: '0.98rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Terminal size={16} color="var(--primary)" /> Output
            </h2>
            <pre className="output-block" style={{ margin: 0 }}>{lesson.output}</pre>
          </section>

          <section style={{ background: 'var(--primary-light)', border: '1px solid var(--primary-border)', padding: '0.95rem 1rem', borderRadius: 'var(--radius-sm)' }}>
            <h2 style={{ margin: '0 0 0.3rem', fontSize: '0.94rem', color: 'var(--primary-dark)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Lightbulb size={16} color="var(--primary)" /> Practical Note
            </h2>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--primary-dark)' }}>
              {lesson.practicalExample}
            </p>
          </section>

          <section>
            <h2 style={{ margin: '0 0 0.5rem', fontSize: '0.98rem' }}>Key Takeaways</h2>
            <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'grid', gap: '0.35rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {(lesson.keyPoints || []).map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
          </section>

          <section style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
            <h2 style={{ margin: '0 0 0.75rem', fontSize: '0.98rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              <HelpCircle size={16} color="var(--primary)" /> Quick Check
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {(lesson.practiceQuestions || []).map((pq, qIdx) => {
                const chosen = selectedAnswers[qIdx];
                return (
                  <div key={qIdx} style={{ padding: '0.85rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-main)', border: '1px solid var(--border)' }}>
                    <div style={{ fontWeight: 600, marginBottom: '0.55rem', fontSize: '0.9rem' }}>
                      {qIdx + 1}. {pq.question}
                    </div>
                    <div style={{ display: 'grid', gap: '0.4rem' }}>
                      {pq.options.map((opt, oIdx) => {
                        const isSelected = chosen === oIdx;
                        const isCorrect = oIdx === pq.answerIndex;
                        let bg = '#ffffff';
                        let border = 'var(--border)';
                        if (chosen !== undefined) {
                          if (isCorrect) {
                            bg = 'var(--success-bg)';
                            border = 'var(--success)';
                          } else if (isSelected) {
                            bg = 'var(--error-bg)';
                            border = 'var(--error)';
                          }
                        }
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => setSelectedAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                            style={{
                              textAlign: 'left',
                              padding: '0.5rem 0.75rem',
                              borderRadius: 'var(--radius-xs)',
                              border: `1px solid ${border}`,
                              background: bg,
                              cursor: 'pointer',
                              fontSize: '0.86rem',
                            }}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Previous / Next Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '1rem', gap: '0.75rem', flexWrap: 'wrap' }}>
            {prevLesson ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => navigate(`/lessons/${prevLesson.slug || prevLesson._id}`)}
              >
                <ArrowLeft size={14} /> Previous: {prevLesson.title}
              </button>
            ) : (
              <span />
            )}

            {nextLesson && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate(`/lessons/${nextLesson.slug || nextLesson._id}`)}
              >
                Next: {nextLesson.title} <ArrowRight size={14} />
              </button>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
