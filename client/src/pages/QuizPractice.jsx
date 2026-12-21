import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import api from '../services/api';

export default function QuizPractice() {
  const navigate = useNavigate();

  const [language, setLanguage] = useState('Java');
  const [topic, setTopic] = useState('All Topics');
  const [difficulty, setDifficulty] = useState('Beginner');
  const [questionCount, setQuestionCount] = useState(5);
  const [questionType, setQuestionType] = useState('Mixed');
  const [mode, setMode] = useState('ai');

  const [activeQuiz, setActiveQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    setError('');
    try {
      const { data } = await api.post('/quizzes/generate', {
        language,
        topic,
        difficulty,
        count: questionCount,
        questionType,
        mode,
      });
      setActiveQuiz(data.quiz);
      setAnswers({});
    } catch (err) {
      setError(err.message || 'Failed to generate quiz.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz) return;
    setSubmitting(true);
    setError('');
    try {
      const answerArray = activeQuiz.questions.map((_q, idx) =>
        answers[idx] !== undefined ? answers[idx] : -1
      );
      const { data } = await api.post(`/quizzes/${activeQuiz._id}/submit`, {
        answers: answerArray,
      });
      navigate('/quiz/result', { state: { result: data.result } });
    } catch (err) {
      setError(err.message || 'Failed to submit quiz.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: 920 }}>
      <div className="welcome-banner" style={{ marginBottom: 0 }}>
        <div>
          <h2>Quiz Generator</h2>
          <p>Generate AI-powered quizzes or load curated practice questions from the backend.</p>
        </div>
      </div>

      {error && (
        <div role="alert" className="card" style={{ background: 'var(--danger-50)', color: 'var(--danger-600)' }}>
          {error}
        </div>
      )}

      {!activeQuiz ? (
        <form className="card" onSubmit={handleGenerate}>
          <h3 style={{ margin: '0 0 1rem', fontSize: '1.08rem', color: 'var(--text-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={18} color="var(--primary-600)" /> Configure Your Quiz
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div className="form-field">
              <label htmlFor="quiz-mode">Question Source</label>
              <select id="quiz-mode" className="form-select" value={mode} onChange={(e) => setMode(e.target.value)}>
                <option value="ai">AI Generated (Requires AI_API_KEY)</option>
                <option value="bank">Curated Question Bank</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="quiz-lang">Programming Language</label>
              <select id="quiz-lang" className="form-select" value={language} onChange={(e) => setLanguage(e.target.value)}>
                <option value="Java">Java</option>
                <option value="Python">Python</option>
                <option value="JavaScript">JavaScript</option>
                <option value="C++">C++</option>
                <option value="React.js">React.js</option>
                <option value="Data Structures and Algorithms">Data Structures & Algorithms</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="quiz-topic">Topic</label>
              <input
                id="quiz-topic"
                type="text"
                className="form-input"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Loops, OOP, Async JS"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="quiz-diff">Difficulty</label>
              <select id="quiz-diff" className="form-select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="quiz-count">Number of Questions</label>
              <select id="quiz-count" className="form-select" value={questionCount} onChange={(e) => setQuestionCount(Number(e.target.value))}>
                <option value={3}>3 Questions</option>
                <option value={5}>5 Questions</option>
                <option value={7}>7 Questions</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="quiz-type">Question Format</label>
              <select id="quiz-type" className="form-select" value={questionType} onChange={(e) => setQuestionType(e.target.value)}>
                <option value="Mixed">Mixed (All Types)</option>
                <option value="Multiple-choice">Multiple-choice</option>
                <option value="Output Prediction">Output Prediction</option>
                <option value="Debugging">Debugging</option>
                <option value="Conceptual">Conceptual</option>
                <option value="Logical">Logical</option>
                <option value="Code-based">Code-based</option>
              </select>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={generating}>
            <Sparkles size={16} /> {generating ? 'Generating Quiz...' : 'Start Quiz'}
          </button>
        </form>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <strong>{activeQuiz.language}</strong> · {activeQuiz.topic} ({activeQuiz.difficulty})
            </div>
            <span className="badge badge-blue">
              Answered {Object.keys(answers).length} / {activeQuiz.questions.length}
            </span>
          </div>

          {activeQuiz.questions.map((q, idx) => (
            <div key={idx} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span className="badge badge-purple">{q.type}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Question {idx + 1}</span>
              </div>
              <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontWeight: 600, fontSize: '0.98rem', color: 'var(--text-navy)', margin: '0 0 0.85rem' }}>
                {q.question}
              </pre>
              <div style={{ display: 'grid', gap: '0.55rem' }}>
                {q.options.map((opt, oIdx) => {
                  const selected = answers[idx] === oIdx;
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [idx]: oIdx }))}
                      style={{
                        textAlign: 'left',
                        padding: '0.7rem 0.9rem',
                        borderRadius: 'var(--radius-sm)',
                        border: selected ? '2px solid var(--primary-600)' : '1px solid var(--border-color)',
                        background: selected ? 'var(--primary-50)' : '#ffffff',
                        fontWeight: selected ? 600 : 400,
                        cursor: 'pointer',
                      }}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setActiveQuiz(null)}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={handleSubmitQuiz} disabled={submitting}>
              <CheckCircle2 size={16} /> {submitting ? 'Submitting...' : 'Submit Quiz'} <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
