import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, CheckCircle2, XCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import { LoadingSkeleton } from '../components/LoadingSkeleton';

const DIFFICULTIES = [
  'All',
  'Ultra Beginner',
  'Beginner',
  'Intermediate',
  'Upper Intermediate',
  'Advanced',
  'Expert',
  'Extreme',
];

const QUESTION_TYPES = [
  'All',
  'Conceptual',
  'Syntax',
  'Output Prediction',
  'Debugging',
  'Logic-based',
  'Code-based',
  'Real-world Scenario',
];

export default function MCQPractice() {
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState('');
  const [difficultyLevel, setDifficultyLevel] = useState('All');
  const [questionType, setQuestionType] = useState('All');
  const [mode, setMode] = useState('all');
  const [page, setPage] = useState(1);

  const [questions, setQuestions] = useState([]);
  const [totalAvailable, setTotalAvailable] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [attemptResults, setAttemptResults] = useState({});

  useEffect(() => {
    api.get('/courses').then(({ data }) => setCourses(data.courses || [])).catch(() => {});
    api.get('/questions/stats/me').then(({ data }) => setStats(data)).catch(() => {});
  }, []);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '5',
        difficultyLevel,
        questionType,
        mode,
      });
      if (courseId) params.set('courseId', courseId);

      const { data } = await api.get(`/questions?${params.toString()}`);
      setQuestions(data.questions || []);
      setTotalAvailable(data.totalAvailable || 0);
      setTotalPages(data.totalPages || 1);
    } finally {
      setLoading(false);
    }
  }, [page, courseId, difficultyLevel, questionType, mode]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const handleAttempt = async (qId, optionIdx) => {
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
    const { data } = await api.post(`/questions/${qId}/attempt`, { selectedAnswer: optionIdx });
    setAttemptResults((prev) => ({ ...prev, [qId]: data }));
    api.get('/questions/stats/me').then(({ data: s }) => setStats(s)).catch(() => {});
  };

  const handleBookmark = async (qId) => {
    const { data } = await api.post(`/questions/${qId}/bookmark`, {});
    setQuestions((prev) =>
      prev.map((q) => (q._id === qId ? { ...q, isBookmarked: data.isBookmarked } : q))
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem', maxWidth: 940 }}>
      <PageHeader
        title="MCQ Question Bank"
        subtitle="Practice validated questions by difficulty, type, unanswered status, or past mistakes."
        actions={
          <>
            <Link to="/bookmarks" className="btn btn-secondary btn-sm">
              Bookmarks ({stats?.bookmarkCount ?? 0})
            </Link>
            <Link to="/revision" className="btn btn-secondary btn-sm">
              Wrong Answer Revision ({stats?.revisionCount ?? 0})
            </Link>
          </>
        }
      />

      {/* Honest Question Count & Accuracy Strip */}
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
        <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Showing <strong style={{ color: 'var(--text-primary)' }}>{totalAvailable}</strong> validated question(s) matching filters
        </div>
        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.84rem' }}>
          <span>Attempted: <strong>{stats?.totalAttempts ?? 0}</strong></span>
          <span>Accuracy: <strong>{stats?.accuracy ?? 0}%</strong></span>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '0.75rem' }}>
        <select
          className="form-select"
          value={courseId}
          onChange={(e) => { setCourseId(e.target.value); setPage(1); }}
          aria-label="Filter by course"
        >
          <option value="">All Courses</option>
          {courses.map((c) => (
            <option key={c._id} value={c._id}>{c.title}</option>
          ))}
        </select>

        <select
          className="form-select"
          value={difficultyLevel}
          onChange={(e) => { setDifficultyLevel(e.target.value); setPage(1); }}
          aria-label="Filter by difficulty level"
        >
          {DIFFICULTIES.map((d) => (
            <option key={d} value={d}>{d === 'All' ? 'All Levels' : d}</option>
          ))}
        </select>

        <select
          className="form-select"
          value={questionType}
          onChange={(e) => { setQuestionType(e.target.value); setPage(1); }}
          aria-label="Filter by question type"
        >
          {QUESTION_TYPES.map((t) => (
            <option key={t} value={t}>{t === 'All' ? 'All Types' : t}</option>
          ))}
        </select>

        <select
          className="form-select"
          value={mode}
          onChange={(e) => { setMode(e.target.value); setPage(1); }}
          aria-label="Filter by practice mode"
        >
          <option value="all">All Questions</option>
          <option value="unanswered">Unanswered Only</option>
          <option value="incorrect">Previously Incorrect</option>
        </select>
      </div>

      {loading ? (
        <LoadingSkeleton rows={3} height={130} />
      ) : questions.length === 0 ? (
        <EmptyState
          title="No validated questions match these filters"
          description="Try selecting All Levels or All Courses to practice available validated questions."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {questions.map((q) => {
            const chosen = selectedAnswers[q._id];
            const result = attemptResults[q._id];

            return (
              <article key={q._id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.65rem' }}>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <span className="badge badge-blue">{q.difficultyLevel}</span>
                    <span className="badge badge-neutral">{q.questionType}</span>
                    {q.topic?.title && <span className="badge badge-neutral">{q.topic.title}</span>}
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => handleBookmark(q._id)}
                    aria-label="Bookmark question"
                  >
                    <Bookmark
                      size={15}
                      fill={q.isBookmarked ? 'var(--primary)' : 'none'}
                      color={q.isBookmarked ? 'var(--primary)' : 'var(--text-secondary)'}
                    />
                    {q.isBookmarked ? 'Saved' : 'Bookmark'}
                  </button>
                </div>

                <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontWeight: 600, fontSize: '0.96rem', margin: '0 0 0.85rem' }}>
                  {q.questionText}
                </pre>

                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  {q.options.map((opt, idx) => {
                    let bg = '#ffffff';
                    let border = 'var(--border)';
                    if (result) {
                      if (idx === result.correctAnswer) {
                        bg = 'var(--success-bg)';
                        border = 'var(--success)';
                      } else if (idx === chosen && !result.isCorrect) {
                        bg = 'var(--error-bg)';
                        border = 'var(--error)';
                      }
                    } else if (chosen === idx) {
                      bg = 'var(--primary-light)';
                      border = 'var(--primary)';
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={Boolean(result)}
                        onClick={() => handleAttempt(q._id, idx)}
                        style={{
                          textAlign: 'left',
                          padding: '0.65rem 0.85rem',
                          borderRadius: 'var(--radius-xs)',
                          border: `1px solid ${border}`,
                          background: bg,
                          cursor: result ? 'default' : 'pointer',
                          fontSize: '0.88rem',
                        }}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {result && (
                  <div
                    style={{
                      marginTop: '0.85rem',
                      padding: '0.75rem 0.9rem',
                      borderRadius: 'var(--radius-xs)',
                      background: result.isCorrect ? 'var(--success-bg)' : 'var(--error-bg)',
                      border: `1px solid ${result.isCorrect ? 'var(--success-border)' : 'var(--error-border)'}`,
                      fontSize: '0.85rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: result.isCorrect ? 'var(--success)' : 'var(--error)', marginBottom: '0.25rem' }}>
                      {result.isCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                      {result.isCorrect ? 'Correct!' : 'Incorrect — added to Wrong Answer Revision'}
                    </div>
                    <div style={{ color: 'var(--text-primary)' }}>{result.explanation}</div>
                  </div>
                )}
              </article>
            );
          })}

          {/* Pagination */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={14} /> Previous
            </button>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
