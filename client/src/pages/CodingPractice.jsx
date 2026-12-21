import { useState } from 'react';
import { Code2, Play, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';
import { CODING_PROBLEMS } from '../data/mockData';
import { useAuth } from '../context/AuthContext';

export default function CodingPractice() {
  const { recordActivity } = useAuth();
  const [selectedId, setSelectedId] = useState(CODING_PROBLEMS[0].id);
  const problem = CODING_PROBLEMS.find((p) => p.id === selectedId) || CODING_PROBLEMS[0];
  const [code, setCode] = useState(problem.starterCode);
  const [feedback, setFeedback] = useState(null);

  const handleSelectProblem = (p) => {
    setSelectedId(p.id);
    setCode(p.starterCode);
    setFeedback(null);
  };

  const handleSubmit = () => {
    const trimmed = code.trim();
    if (trimmed.length < 20) {
      setFeedback({
        passed: false,
        title: 'Solution Incomplete',
        message: 'Please write a complete implementation before submitting.',
      });
      return;
    }

    const matched = problem.expectedKeywords.every((kw) => trimmed.includes(kw));
    if (matched) {
      recordActivity(`Submitted solution for "${problem.title}"`, 'code');
      setFeedback({
        passed: true,
        title: 'Submission Accepted (Static Check Passed)',
        message: `Your ${problem.language} solution structure matches expected patterns for "${problem.title}".`,
      });
    } else {
      setFeedback({
        passed: false,
        title: 'Review Logic',
        message: `Make sure your solution includes required constructs (${problem.expectedKeywords.join(', ')}) and returns the expected result.`,
      });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="welcome-banner" style={{ marginBottom: 0 }}>
        <div>
          <h2>Coding Practice</h2>
          <p>Solve algorithmic problems with structured examples and instant feedback.</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
        {CODING_PROBLEMS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`btn btn-sm ${p.id === problem.id ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => handleSelectProblem(p)}
          >
            {p.title} ({p.language})
          </button>
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="card col-span-6" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--text-navy)' }}>{problem.title}</h3>
            <span className={`badge ${problem.difficulty === 'Easy' ? 'badge-green' : 'badge-amber'}`}>
              {problem.difficulty}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <span className="badge badge-blue">{problem.language}</span>
            <span className="badge badge-purple">{problem.topic}</span>
          </div>
          <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{problem.description}</p>

          <div>
            <strong style={{ fontSize: '0.86rem' }}>Example Input</strong>
            <pre className="output-block" style={{ marginTop: '0.35rem' }}>{problem.exampleInput}</pre>
          </div>
          <div>
            <strong style={{ fontSize: '0.86rem' }}>Example Output</strong>
            <pre className="output-block" style={{ marginTop: '0.35rem' }}>{problem.exampleOutput}</pre>
          </div>
          <div>
            <strong style={{ fontSize: '0.86rem' }}>Constraints</strong>
            <ul style={{ margin: '0.35rem 0 0', paddingLeft: '1.25rem', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              {problem.constraints.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="card col-span-6" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-navy)' }}>
              <Code2 size={18} color="var(--primary-600)" /> Code Editor ({problem.language})
            </span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setCode(problem.starterCode);
                setFeedback(null);
              }}
            >
              <RotateCcw size={14} /> Reset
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
              fontSize: '0.86rem',
              lineHeight: 1.55,
              padding: '0.9rem',
              borderRadius: 'var(--radius-md)',
              background: '#0f172a',
              color: '#e2e8f0',
              border: '1px solid #334155',
              resize: 'vertical',
            }}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-primary" onClick={handleSubmit}>
              <Play size={16} /> Submit Solution
            </button>
          </div>

          {feedback && (
            <div
              role="status"
              style={{
                padding: '0.85rem 1rem',
                borderRadius: 'var(--radius-sm)',
                background: feedback.passed ? 'var(--success-50)' : 'var(--warning-50)',
                color: feedback.passed ? 'var(--success-600)' : 'var(--warning-600)',
                display: 'flex',
                gap: '0.6rem',
                alignItems: 'flex-start',
              }}
            >
              {feedback.passed ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{feedback.title}</div>
                <div style={{ fontSize: '0.84rem' }}>{feedback.message}</div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
