import { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Award, CheckCircle2, XCircle, RotateCcw, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { CircularProgress } from '../components/ProgressBar';
import { LoadingSkeleton } from '../components/LoadingSkeleton';

export default function QuizResult() {
  const location = useLocation();
  const [result, setResult] = useState(location.state?.result || null);
  const [loading, setLoading] = useState(!location.state?.result);

  useEffect(() => {
    if (result) return;
    api
      .get('/quizzes/results/me')
      .then(({ data }) => {
        if (data.results?.length) setResult(data.results[0]);
      })
      .finally(() => setLoading(false));
  }, [result]);

  if (loading) return <LoadingSkeleton rows={3} height={90} />;

  if (!result) {
    return (
      <div className="card">
        <h3>No quiz result found</h3>
        <Link to="/quiz" className="btn btn-primary btn-sm">
          Take a Quiz
        </Link>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: 880 }}>
      <section className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <CircularProgress value={result.score} size={74} strokeWidth={7} />
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.8rem', fontWeight: 600, color: 'var(--primary)' }}>
              <Award size={15} /> Quiz Summary
            </div>
            <h1 style={{ margin: '0.15rem 0', fontSize: '1.45rem' }}>
              {result.correctAnswers} / {result.totalQuestions} Correct ({result.score}%)
            </h1>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              {result.language} · {result.topic} · {result.difficulty} · Incorrect: {result.incorrectAnswers}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.55rem' }}>
          <Link to="/quiz" className="btn btn-primary btn-sm">
            <RotateCcw size={14} /> Retry Quiz
          </Link>
          <Link to="/dashboard" className="btn btn-secondary btn-sm">
            Return to Dashboard <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {result.breakdown && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Answer Explanations</h2>
          {result.breakdown.map((item, idx) => (
            <div
              key={idx}
              className="card"
              style={{
                borderLeft: `3px solid ${item.isCorrect ? 'var(--success)' : 'var(--error)'}`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: '0.4rem' }}>
                {item.isCorrect ? (
                  <CheckCircle2 size={17} color="var(--success)" />
                ) : (
                  <XCircle size={17} color="var(--error)" />
                )}
                <strong style={{ fontSize: '0.9rem' }}>Question {idx + 1}</strong>
              </div>
              <p style={{ margin: '0 0 0.5rem', fontWeight: 600, fontSize: '0.92rem' }}>{item.question}</p>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                Your answer:{' '}
                <strong>
                  {item.userAnswer >= 0 && item.options[item.userAnswer]
                    ? item.options[item.userAnswer]
                    : 'Not answered'}
                </strong>
                {!item.isCorrect && (
                  <>
                    {' '}· Correct answer:{' '}
                    <strong style={{ color: 'var(--success)' }}>{item.options[item.correctAnswer]}</strong>
                  </>
                )}
              </div>
              <div style={{ fontSize: '0.84rem', background: 'var(--bg-main)', border: '1px solid var(--border)', padding: '0.6rem 0.8rem', borderRadius: 'var(--radius-xs)' }}>
                <strong>Explanation:</strong> {item.explanation}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
