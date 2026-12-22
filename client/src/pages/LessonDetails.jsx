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
  AlertTriangle,
  BookOpen,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ProgressBar } from '../components/ProgressBar';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import AdditionalResources from '../components/AdditionalResources';

const SECTIONS = [
  { id: 'theory', label: 'A. Theory' },
  { id: 'conceptual', label: 'B. Concepts' },
  { id: 'syntax', label: 'C–D. Syntax & Examples' },
  { id: 'errors', label: 'E. Common Errors' },
  { id: 'revision', label: 'F. Quick Revision' },
  { id: 'practice', label: 'G. Practice' },
];

export default function LessonDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { completedLessonIds, completeLesson } = useAuth();
  const [lesson, setLesson] = useState(null);
  const [courseLessons, setCourseLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeSection, setActiveSection] = useState('theory');
  const [selectedAnswers, setSelectedAnswers] = useState({});

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSelectedAnswers({});
    setActiveSection('theory');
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

  const handleCopy = (text) => {
    navigator.clipboard?.writeText(text || '');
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

        {/* Center 7-Section Lesson Content */}
        <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
              <span className="badge badge-blue">{lesson.course?.title} · {lesson.chapterTitle}</span>
              <span className="badge badge-neutral">Level {lesson.levelNumber || 2}</span>
            </div>
            <h1 style={{ margin: '0 0 0.5rem', fontSize: '1.5rem' }}>{lesson.title}</h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.65 }}>
              {lesson.explanation}
            </p>
          </div>

          {/* Section Switcher */}
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
            {SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                className={`btn btn-sm ${activeSection === sec.id ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveSection(sec.id)}
              >
                {sec.label}
              </button>
            ))}
          </div>

          {/* A. THEORY */}
          {activeSection === 'theory' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <section>
                <h2 style={{ margin: '0 0 0.4rem', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <BookOpen size={16} color="var(--primary)" /> Theory & Definition
                </h2>
                <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                  {lesson.theory?.definition || lesson.explanation}
                </p>
                {lesson.theory?.importance && (
                  <p style={{ margin: '0.6rem 0 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    <strong>Why it matters:</strong> {lesson.theory.importance}
                  </p>
                )}
              </section>

              {lesson.theory?.realWorldApplications?.length > 0 && (
                <section>
                  <h3 style={{ margin: '0 0 0.4rem', fontSize: '0.94rem' }}>Real-World Applications</h3>
                  <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {lesson.theory.realWorldApplications.map((app, i) => <li key={i}>{app}</li>)}
                  </ul>
                </section>
              )}

              {lesson.theory?.terminology?.length > 0 && (
                <section>
                  <h3 style={{ margin: '0 0 0.4rem', fontSize: '0.94rem' }}>Key Terminology</h3>
                  <div style={{ display: 'grid', gap: '0.45rem' }}>
                    {lesson.theory.terminology.map((t, i) => (
                      <div key={i} style={{ padding: '0.55rem 0.75rem', background: 'var(--bg-main)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xs)', fontSize: '0.86rem' }}>
                        <strong>{t.term}:</strong> {t.meaning}
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {/* B. CONCEPTUAL UNDERSTANDING */}
          {activeSection === 'conceptual' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <section>
                <h2 style={{ margin: '0 0 0.4rem', fontSize: '1rem' }}>How It Works Internally</h2>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  {lesson.conceptual?.internalWorking || lesson.practicalExample || lesson.explanation}
                </p>
              </section>

              {lesson.conceptual?.visualDiagram && (
                <section>
                  <h3 style={{ margin: '0 0 0.4rem', fontSize: '0.92rem' }}>Flow Diagram</h3>
                  <pre className="output-block" style={{ margin: 0 }}>{lesson.conceptual.visualDiagram}</pre>
                </section>
              )}

              {lesson.conceptual?.stepByStep?.length > 0 && (
                <section>
                  <h3 style={{ margin: '0 0 0.4rem', fontSize: '0.92rem' }}>Step-by-Step Breakdown</h3>
                  <ol style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {lesson.conceptual.stepByStep.map((s, i) => <li key={i}>{s}</li>)}
                  </ol>
                </section>
              )}

              {lesson.conceptual?.misconceptions?.length > 0 && (
                <section style={{ background: 'var(--warning-bg)', border: '1px solid var(--warning-border)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)' }}>
                  <strong style={{ fontSize: '0.88rem', color: '#b45309' }}>Common Misconceptions</strong>
                  <ul style={{ margin: '0.35rem 0 0', paddingLeft: '1.2rem', fontSize: '0.85rem', color: '#92400e' }}>
                    {lesson.conceptual.misconceptions.map((m, i) => <li key={i}>{m}</li>)}
                  </ul>
                </section>
              )}
            </div>
          )}

          {/* C & D. SYNTAX & PRACTICAL EXAMPLES */}
          {activeSection === 'syntax' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              <section>
                <h2 style={{ margin: '0 0 0.4rem', fontSize: '0.98rem' }}>Syntax</h2>
                <pre className="code-block" style={{ margin: 0 }}>{lesson.syntax}</pre>
              </section>

              <section>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: '0.98rem' }}>Primary Code Example</h2>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleCopy(lesson.codeExample)}>
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="code-block">{lesson.codeExample}</pre>
                <div style={{ fontWeight: 600, fontSize: '0.84rem', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Terminal size={15} color="var(--primary)" /> Expected Output
                </div>
                <pre className="output-block" style={{ marginTop: '0.3rem' }}>{lesson.output}</pre>
              </section>

              {lesson.practicalExamples?.map((ex, idx) => (
                <section key={idx} style={{ borderTop: '1px solid var(--border)', paddingTop: '0.85rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.35rem' }}>
                    <span className="badge badge-blue">{ex.level}</span>
                    <strong style={{ fontSize: '0.92rem' }}>{ex.title}</strong>
                  </div>
                  <pre className="code-block">{ex.code}</pre>
                  <pre className="output-block">{ex.output}</pre>
                </section>
              ))}
            </div>
          )}

          {/* E. COMMON ERRORS */}
          {activeSection === 'errors' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <h2 style={{ margin: 0, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <AlertTriangle size={16} color="var(--warning)" /> Common Errors & Debugging
              </h2>
              {lesson.commonErrors?.length > 0 ? (
                lesson.commonErrors.map((err, idx) => (
                  <div key={idx} style={{ padding: '0.9rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg-main)' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--error)', marginBottom: '0.3rem' }}>
                      {err.errorTitle}
                    </div>
                    <p style={{ margin: '0 0 0.35rem', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                      <strong>Why it occurs:</strong> {err.whyItOccurs}
                    </p>
                    <p style={{ margin: '0 0 0.45rem', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                      <strong>How to debug:</strong> {err.howToDebug}
                    </p>
                    {err.correctedCode && <pre className="code-block" style={{ margin: 0 }}>{err.correctedCode}</pre>}
                  </div>
                ))
              ) : (
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  Watch out for syntax typos, missing semicolons or brackets, and mismatched data types.
                </p>
              )}
            </div>
          )}

          {/* F. QUICK REVISION */}
          {activeSection === 'revision' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <section style={{ background: 'var(--primary-light)', border: '1px solid var(--primary-border)', padding: '0.95rem 1rem', borderRadius: 'var(--radius-sm)' }}>
                <h2 style={{ margin: '0 0 0.45rem', fontSize: '0.96rem', color: 'var(--primary-dark)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Lightbulb size={16} color="var(--primary)" /> Key Takeaways & Short Notes
                </h2>
                <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.88rem', color: 'var(--primary-dark)' }}>
                  {[...(lesson.keyPoints || []), ...(lesson.quickRevision?.shortNotes || [])].map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </section>

              {lesson.quickRevision?.interviewQuestions?.length > 0 && (
                <section>
                  <h3 style={{ margin: '0 0 0.5rem', fontSize: '0.96rem' }}>Important Interview Questions</h3>
                  {lesson.quickRevision.interviewQuestions.map((iq, idx) => (
                    <div key={idx} style={{ padding: '0.75rem', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border)', marginBottom: '0.5rem' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem', marginBottom: '0.25rem' }}>{iq.question}</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{iq.answer}</div>
                    </div>
                  ))}
                </section>
              )}
            </div>
          )}

          {/* G. PRACTICE */}
          {activeSection === 'practice' && (
            <section style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <h2 style={{ margin: 0, fontSize: '0.98rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <HelpCircle size={16} color="var(--primary)" /> Lesson Practice Check
                </h2>
                <Link to="/mcq-practice" className="btn btn-secondary btn-sm">
                  Open Full MCQ Question Bank <ArrowRight size={13} />
                </Link>
              </div>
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
          )}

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

      <AdditionalResources
        courseId={lesson.course?._id}
        chapterId={lesson.chapterSlug}
        chapterTitle={lesson.chapterTitle}
      />
    </div>
  );
}
