import { useEffect, useState } from 'react';
import { Code2, Play, RotateCcw, CheckCircle2, AlertCircle, Lightbulb } from 'lucide-react';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import { LoadingSkeleton } from '../components/LoadingSkeleton';

const PUZZLE_TYPES = [
  'All',
  'Predict the output',
  'Find the error',
  'Complete missing code',
  'Arrange code in correct order',
  'Write a program from scratch',
  'Optimize the solution',
  'Explain what the code does',
  'Find the logical mistake',
];

export default function CodingPractice() {
  const [problems, setProblems] = useState([]);
  const [puzzleTypeFilter, setPuzzleTypeFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [code, setCode] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [revealedHints, setRevealedHints] = useState([]);
  const [hasMoreHints, setHasMoreHints] = useState(true);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      puzzleType: puzzleTypeFilter,
      difficulty: difficultyFilter,
    });
    api
      .get(`/coding/problems?${params.toString()}`)
      .then(({ data }) => {
        const list = data.problems || [];
        setProblems(list);
        if (list.length > 0) {
          setSelectedProblem(list[0]);
          setCode(list[0].starterCode || '');
          setRevealedHints([]);
          setHasMoreHints(true);
          setFeedback(null);
        } else {
          setSelectedProblem(null);
        }
      })
      .finally(() => setLoading(false));
  }, [puzzleTypeFilter, difficultyFilter]);

  const handleSelectProblem = (p) => {
    setSelectedProblem(p);
    setCode(p.starterCode || '');
    setFeedback(null);
    setRevealedHints([]);
    setHasMoreHints(true);
  };

  const handleGetHint = async () => {
    if (!selectedProblem || !hasMoreHints) return;
    const step = revealedHints.length;
    const { data } = await api.get(`/coding/problems/${selectedProblem._id}/hint?step=${step}`);
    if (data.hint) {
      setRevealedHints((prev) => [...prev, data.hint]);
    }
    setHasMoreHints(Boolean(data.hasMore));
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
        explanation: data.explanation,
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      <PageHeader
        title="Coding Puzzle Arena"
        subtitle="Solve 8 types of programming puzzles with progressive hints and safe evaluation."
      />

      <div className="card" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <select
          className="form-select"
          style={{ width: 'auto', minWidth: 220 }}
          value={puzzleTypeFilter}
          onChange={(e) => setPuzzleTypeFilter(e.target.value)}
          aria-label="Filter by puzzle type"
        >
          {PUZZLE_TYPES.map((pt) => (
            <option key={pt} value={pt}>{pt === 'All' ? 'All Puzzle Types' : pt}</option>
          ))}
        </select>

        <select
          className="form-select"
          style={{ width: 'auto', minWidth: 160 }}
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
          aria-label="Filter by difficulty"
        >
          {['All', 'Easy', 'Medium', 'Hard', 'Expert', 'Extreme'].map((d) => (
            <option key={d} value={d}>{d === 'All' ? 'All Difficulties' : d}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} height={100} />
      ) : !selectedProblem ? (
        <div className="card">No coding puzzles match the selected filters.</div>
      ) : (
        <>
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <h2 style={{ margin: 0, fontSize: '1.1rem' }}>{selectedProblem.title}</h2>
                <span className={`badge ${selectedProblem.difficulty === 'Easy' ? 'badge-green' : 'badge-amber'}`}>
                  {selectedProblem.difficulty}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                <span className="badge badge-blue">{selectedProblem.puzzleType || 'Coding Problem'}</span>
                <span className="badge badge-neutral">{selectedProblem.language}</span>
                <span className="badge badge-neutral">{selectedProblem.topic}</span>
              </div>
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'inherit', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                {selectedProblem.description}
              </pre>

              <div>
                <strong style={{ fontSize: '0.82rem' }}>Sample Input</strong>
                <pre className="output-block" style={{ marginTop: '0.3rem' }}>{selectedProblem.sampleInput}</pre>
              </div>
              <div>
                <strong style={{ fontSize: '0.82rem' }}>Sample Output</strong>
                <pre className="output-block" style={{ marginTop: '0.3rem' }}>{selectedProblem.sampleOutput}</pre>
              </div>

              {/* Progressive Hints */}
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <strong style={{ fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Lightbulb size={15} color="var(--warning)" /> Progressive Hints
                  </strong>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleGetHint}
                    disabled={!hasMoreHints}
                  >
                    {hasMoreHints ? `Reveal Hint #${revealedHints.length + 1}` : 'All Hints Shown'}
                  </button>
                </div>
                {revealedHints.map((h, i) => (
                  <div key={i} style={{ padding: '0.55rem 0.75rem', borderRadius: 'var(--radius-xs)', background: 'var(--warning-bg)', border: '1px solid var(--warning-border)', fontSize: '0.83rem', marginBottom: '0.4rem' }}>
                    <strong>Hint {i + 1}:</strong> {h}
                  </div>
                ))}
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
                  Evaluated safely via static structure check.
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
                    {feedback.explanation && (
                      <div style={{ fontSize: '0.8rem', marginTop: 4, color: 'var(--text-primary)' }}>
                        <strong>Explanation:</strong> {feedback.explanation}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
