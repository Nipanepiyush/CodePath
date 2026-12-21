import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Check,
  Lightbulb,
  Terminal,
  HelpCircle,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LessonDetails() {
  const { id } = useParams();
  const { completedLessonIds, completeLesson } = useAuth();
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await api.get(`/lessons/${id}`);
        if (active) setLesson(data.lesson);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <div className="card">Loading lesson...</div>;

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

  const isCompleted = completedLessonIds.some((lid) => String(lid) === String(lesson._id));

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: 960 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <Link to={`/courses/${lesson.course?.slug || lesson.course?._id || ''}`} className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} /> Back to {lesson.course?.title || 'Course'}
        </Link>

        <button
          type="button"
          className={`btn btn-sm ${isCompleted ? 'btn-secondary' : 'btn-primary'}`}
          disabled={isCompleted || saving}
          onClick={handleComplete}
        >
          <CheckCircle2 size={16} color={isCompleted ? 'var(--success-600)' : '#fff'} />
          {isCompleted ? 'Completed' : saving ? 'Saving...' : 'Mark as Completed'}
        </button>
      </div>

      <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div>
          <span className="badge badge-blue" style={{ marginBottom: '0.5rem' }}>
            {lesson.course?.title} · {lesson.chapterTitle}
          </span>
          <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.55rem', color: 'var(--text-navy)' }}>
            {lesson.title}
          </h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.96rem', lineHeight: 1.65 }}>
            {lesson.explanation}
          </p>
        </div>

        <section>
          <h3 style={{ margin: '0 0 0.4rem', fontSize: '1rem', color: 'var(--text-navy)' }}>Syntax</h3>
          <pre className="code-block" style={{ margin: 0 }}>{lesson.syntax}</pre>
        </section>

        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-navy)' }}>Code Example</h3>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleCopy}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="code-block">{lesson.codeExample}</pre>
        </section>

        <section>
          <h3 style={{ margin: '0 0 0.4rem', fontSize: '1rem', color: 'var(--text-navy)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Terminal size={17} color="var(--primary-600)" /> Output
          </h3>
          <pre className="output-block" style={{ margin: 0 }}>{lesson.output}</pre>
        </section>

        <section style={{ background: 'var(--primary-50)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
          <h3 style={{ margin: '0 0 0.35rem', fontSize: '0.98rem', color: 'var(--primary-900)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Lightbulb size={17} color="var(--primary-600)" /> Practical Example
          </h3>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--primary-800)' }}>
            {lesson.practicalExample}
          </p>
        </section>

        <section>
          <h3 style={{ margin: '0 0 0.5rem', fontSize: '1rem', color: 'var(--text-navy)' }}>Key Points</h3>
          <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'grid', gap: '0.35rem', color: 'var(--text-secondary)' }}>
            {(lesson.keyPoints || []).map((pt, i) => (
              <li key={i}>{pt}</li>
            ))}
          </ul>
        </section>

        <section style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
          <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', color: 'var(--text-navy)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <HelpCircle size={17} color="var(--primary-600)" /> Quick Practice Questions
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {(lesson.practiceQuestions || []).map((pq, qIdx) => {
              const chosen = selectedAnswers[qIdx];
              return (
                <div key={qIdx} style={{ padding: '0.9rem', borderRadius: 'var(--radius-md)', background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontWeight: 600, marginBottom: '0.6rem', color: 'var(--text-navy)' }}>
                    {qIdx + 1}. {pq.question}
                  </div>
                  <div style={{ display: 'grid', gap: '0.45rem' }}>
                    {pq.options.map((opt, oIdx) => {
                      const isSelected = chosen === oIdx;
                      const isCorrect = oIdx === pq.answerIndex;
                      let bg = '#ffffff';
                      let border = 'var(--border-color)';
                      if (chosen !== undefined) {
                        if (isCorrect) {
                          bg = 'var(--success-50)';
                          border = 'var(--success-600)';
                        } else if (isSelected) {
                          bg = 'var(--danger-50)';
                          border = 'var(--danger-600)';
                        }
                      }
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => setSelectedAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                          style={{
                            textAlign: 'left',
                            padding: '0.55rem 0.8rem',
                            borderRadius: 'var(--radius-sm)',
                            border: `1px solid ${border}`,
                            background: bg,
                            cursor: 'pointer',
                            fontSize: '0.88rem',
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
      </article>
    </div>
  );
}
