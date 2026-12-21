import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, CheckCircle2, XCircle, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import { LoadingSkeleton } from '../components/LoadingSkeleton';

export default function Revision() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [retryFeedback, setRetryFeedback] = useState({});

  useEffect(() => {
    api
      .get('/questions/revision/me')
      .then(({ data }) => setItems(data.revisionItems || []))
      .finally(() => setLoading(false));
  }, []);

  const handleRetry = async (qId, optionIdx) => {
    const { data } = await api.post(`/questions/${qId}/attempt`, { selectedAnswer: optionIdx });
    setRetryFeedback((prev) => ({ ...prev, [qId]: data }));
  };

  if (loading) return <LoadingSkeleton rows={3} height={110} />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem', maxWidth: 900 }}>
      <PageHeader
        title="Wrong Answer Revision"
        subtitle="Retry questions you previously missed until you master the concept."
        actions={
          <Link to="/mcq-practice" className="btn btn-secondary btn-sm">
            <ArrowLeft size={14} /> Question Bank
          </Link>
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon={RotateCcw}
          title="No incorrect questions pending revision"
          description="Great work! Any questions you miss during MCQ practice will appear here for focused review."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {items.map(({ attemptId, question }) => {
            const fb = retryFeedback[question._id];
            return (
              <article key={attemptId} className="card">
                <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.5rem' }}>
                  <span className="badge badge-amber">Needs Revision</span>
                  <span className="badge badge-blue">{question.difficultyLevel}</span>
                </div>
                <p style={{ margin: '0 0 0.75rem', fontWeight: 600 }}>{question.questionText}</p>
                <div style={{ display: 'grid', gap: '0.45rem' }}>
                  {question.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={Boolean(fb)}
                      onClick={() => handleRetry(question._id, idx)}
                      style={{
                        textAlign: 'left',
                        padding: '0.6rem 0.85rem',
                        borderRadius: 'var(--radius-xs)',
                        border: '1px solid var(--border)',
                        background: fb && idx === fb.correctAnswer ? 'var(--success-bg)' : '#ffffff',
                        cursor: fb ? 'default' : 'pointer',
                        fontSize: '0.86rem',
                      }}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {fb && (
                  <div style={{ marginTop: '0.75rem', fontSize: '0.84rem', color: fb.isCorrect ? 'var(--success)' : 'var(--error)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontWeight: 700 }}>
                      {fb.isCorrect ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                      {fb.isCorrect ? 'Mastered! Cleared from revision queue.' : 'Still needs review.'}
                    </div>
                    <div style={{ color: 'var(--text-secondary)', marginTop: 3 }}>{fb.explanation}</div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
