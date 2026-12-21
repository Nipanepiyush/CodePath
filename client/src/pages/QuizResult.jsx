import { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Award, CheckCircle2, XCircle, RotateCcw, ArrowRight } from 'lucide-react';
import api from '../services/api';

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

  if (loading) return <div className="card">Loading quiz results...</div>;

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: 900 }}>
      <section className="performance-strip">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem', opacity: 0.9 }}>
              <Award size={18} /> Quiz Completed
            </div>
            <h2 style={{ margin: '0.25rem 0', fontSize: '1.75rem' }}>
              Score: {result.score}% ({result.correctAnswers}/{result.totalQuestions} Correct)
            </h2>
            <p style={{ margin: 0, opacity: 0.9, fontSize: '0.9rem' }}>
              {result.language} · {result.topic} · {result.difficulty}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <Link to="/quiz" className="btn btn-sm" style={{ background: '#fff', color: 'var(--primary-700)' }}>
              <RotateCcw size={15} /> New Quiz
            </Link>
            <Link to="/analytics" className="btn btn-sm" style={{ background: 'rgba(255,255,255,0.18)', color: '#fff' }}>
              Analytics <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {result.breakdown && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.08rem', color: 'var(--text-navy)' }}>Answer Explanations</h3>
          {result.breakdown.map((item, idx) => (
            <div
              key={idx}
              className="card"
              style={{
                borderLeft: `4px solid ${item.isCorrect ? 'var(--success-600)' : 'var(--danger-600)'}`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.45rem' }}>
                {item.isCorrect ? (
                  <CheckCircle2 size={18} color="var(--success-600)" />
                ) : (
                  <XCircle size={18} color="var(--danger-600)" />
                )}
                <strong>Question {idx + 1}</strong>
              </div>
              <p style={{ margin: '0 0 0.5rem', fontWeight: 600 }}>{item.question}</p>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                Your answer:{' '}
                <strong>
                  {item.userAnswer >= 0 && item.options[item.userAnswer]
                    ? item.options[item.userAnswer]
                    : 'Not answered'}
                </strong>
                {!item.isCorrect && (
                  <>
                    {' '}· Correct answer:{' '}
                    <strong style={{ color: 'var(--success-600)' }}>
                      {item.options[item.correctAnswer]}
                    </strong>
                  </>
                )}
              </div>
              <div style={{ fontSize: '0.85rem', background: 'var(--bg-subtle)', padding: '0.65rem 0.8rem', borderRadius: 'var(--radius-sm)' }}>
                <strong>Explanation:</strong> {item.explanation}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
