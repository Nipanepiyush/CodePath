import { useEffect, useState } from 'react';
import { Code2, Play, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import { LoadingSkeleton } from '../components/LoadingSkeleton';

export default function CodingPractice() {
  const [problems, setProblems] = useState([]);
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [code, setCode] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get('/coding/problems')
      .then(({ data }) => {
        const list = data.problems || [];
        setProblems(list);
        if (list.length > 0) {
          setSelectedProblem(list[0]);
          setCode(list[0].starterCode || '');
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSelectProblem = (p) => {
    setSelectedProblem(p);
    setCode(p.starterCode || '');
    setFeedback(null);
  };

  const handleSubmit = async () => {
    if (!selectedProblem) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const { data } = await api.post(`/coding/problems/${selectedProblem._id}/submit`, { code });
      setFeedback({
        passed: data.passed,
        title: data.status,
        message: data.feedback,
      });
    } catch (err) {
      setFeedback({
        passed: false,
        title: 'Submission Error',
        message: err.message || 'Could not save submission.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSkeleton rows={4} height={100} />;
  if (!selectedProblem) return <div className="card">No coding problems available.</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      <PageHeader
        title="Coding Practice"
        subtitle="Solve algorithmic challenges with safe static evaluation and saved submissions."
      />

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {problems.map((p) => (
          <button
            key={p._id}
            type="button"
            className={`btn btn-sm ${p._id === selectedProblem._id ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => handleSelectProblem(p)}
          >
            {p.title} ({p.language})
          </button>
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="card col-span-6" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>{selectedProblem.title}</h2>
            <span className={`badge ${selectedProblem.difficulty === 'Easy' ? 'badge-green' : 'badge-amber'}`}>
              {selectedProblem.difficulty}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.45rem' }}>
            <span className="badge badge-blue">{selectedProblem.language}</span>
            <span className="badge badge-neutral">{selectedProblem.topic}</span>
          </div>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
            {selectedProblem.description}
          </p>

          <div>
            <strong style={{ fontSize: '0.82rem' }}>Sample Input</strong>
            <pre className="output-block" style={{ marginTop: '0.3rem' }}>{selectedProblem.sampleInput}</pre>
          </div>
          <div>
            <strong style={{ fontSize: '0.82rem' }}>Sample Output</strong>
            <pre className="output-block" style={{ marginTop: '0.3rem' }}>{selectedProblem.sampleOutput}</pre>
          </div>
          <div>
            <strong style={{ fontSize: '0.82rem' }}>Constraints</strong>
            <ul style={{ margin: '0.3rem 0 0', paddingLeft: '1.2rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {(selectedProblem.constraints || []).map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="card col-span-6" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.92rem' }}>
              <Code2 size={17} color="var(--primary)" /> Editor ({selectedProblem.language})
            </span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setCode(selectedProblem.starterCode || '');
                setFeedback(null);
              }}
            >
              <RotateCcw size={13} /> Reset
            </button>
          </div>

          <textarea
            aria-label="Code editor"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            rows={14}
            spellCheck={false}
            style={{
              width: '100%',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.84rem',
              lineHeight: 1.55,
              padding: '0.9rem',
              borderRadius: 'var(--radius-sm)',
              background: '#0f172a',
              color: '#e2e8f0',
              border: '1px solid #334155',
              resize: 'vertical',
            }}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
              Evaluated safely via static structure check (no server-side code execution).
            </span>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleSubmit} disabled={submitting}>
              <Play size={14} /> {submitting ? 'Submitting...' : 'Submit Solution'}
            </button>
          </div>

          {feedback && (
            <div
              role="status"
              style={{
                padding: '0.8rem 0.95rem',
                borderRadius: 'var(--radius-sm)',
                background: feedback.passed ? 'var(--success-bg)' : 'var(--warning-bg)',
                border: `1px solid ${feedback.passed ? 'var(--success-border)' : 'var(--warning-border)'}`,
                color: feedback.passed ? 'var(--success)' : '#b45309',
                display: 'flex',
                gap: '0.55rem',
                alignItems: 'flex-start',
              }}
            >
              {feedback.passed ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{feedback.title}</div>
                <div style={{ fontSize: '0.82rem' }}>{feedback.message}</div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
