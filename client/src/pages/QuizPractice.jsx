import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import { ProgressBar } from '../components/ProgressBar';

export default function QuizPractice() {
  const navigate = useNavigate();

  const [language, setLanguage] = useState('Java');
  const [topic, setTopic] = useState('All Topics');
  const [difficulty, setDifficulty] = useState('Beginner');
  const [questionCount, setQuestionCount] = useState(5);
  const [questionType, setQuestionType] = useState('Mixed');
  const [mode, setMode] = useState('bank');

  const [activeQuiz, setActiveQuiz] = useState(null);
  const [quizMeta, setQuizMeta] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    setError('');
    setQuizMeta(null);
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
      setQuizMeta(data.meta || null);
      setCurrentIdx(0);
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

  const currentQuestion = activeQuiz?.questions?.[currentIdx];
  const totalQuestions = activeQuiz?.questions?.length || 0;
  const answeredCount = Object.keys(answers).length;
  const progressPct = totalQuestions > 0 ? Math.round(((currentIdx + 1) / totalQuestions) * 100) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: 880 }}>
      <PageHeader
        title="Quiz Practice"
        subtitle="Generate AI-powered quizzes or practice from the curated question bank."
      />

      {error && (
        <div role="alert" className="card" style={{ background: 'var(--error-bg)', borderColor: 'var(--error-border)', color: 'var(--error)' }}>
          {error}
        </div>
      )}

      {!activeQuiz ? (
        <form className="card" onSubmit={handleGenerate}>
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={17} color="var(--primary)" /> Configure Your Quiz
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div className="form-field">
              <label htmlFor="quiz-mode">Question Source</label>
              <select id="quiz-mode" className="form-select" value={mode} onChange={(e) => setMode(e.target.value)}>
                <option value="bank">Curated Question Bank</option>
                <option value="ai">AI Generated (Requires AI_API_KEY)</option>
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
            <Sparkles size={15} /> {generating ? 'Generating Quiz...' : 'Start Quiz'}
          </button>
        </form>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {quizMeta?.notice && (
            <div
              role="status"
              className="card"
              style={{
                background: 'var(--primary-light)',
                borderColor: '#BFDBFE',
                color: 'var(--primary-dark)',
                fontSize: '0.88rem',
              }}
            >
              {quizMeta.notice}
            </div>
          )}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                {activeQuiz.language} · {activeQuiz.topic} ({activeQuiz.difficulty})
              </div>
              <span className="badge badge-blue">
                {answeredCount} of {totalQuestions} answered
              </span>
            </div>
            <ProgressBar
              label={`Question ${currentIdx + 1} of ${totalQuestions}`}
              value={progressPct}
              size="sm"
              showMilestones={false}
            />
          </div>

          {currentQuestion && (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.65rem' }}>
                <span className="badge badge-neutral">{currentQuestion.type}</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Question {currentIdx + 1}
                </span>
              </div>

              <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontWeight: 600, fontSize: '1rem', margin: '0 0 1rem' }}>
                {currentQuestion.question}
              </pre>

              <div style={{ display: 'grid', gap: '0.55rem' }}>
                {currentQuestion.options.map((opt, oIdx) => {
                  const selected = answers[currentIdx] === oIdx;
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [currentIdx]: oIdx }))}
                      style={{
                        textAlign: 'left',
                        padding: '0.75rem 0.95rem',
                        borderRadius: 'var(--radius-sm)',
                        border: selected ? '2px solid var(--primary)' : '1px solid var(--border)',
                        background: selected ? 'var(--primary-light)' : '#ffffff',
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
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              >
                <ArrowLeft size={14} /> Previous
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={currentIdx >= totalQuestions - 1}
                onClick={() => setCurrentIdx((i) => Math.min(totalQuestions - 1, i + 1))}
              >
                Next <ArrowRight size={14} />
              </button>
            </div>

            <div style={{ display: 'flex', gap: '0.55rem' }}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setActiveQuiz(null)}>
                Exit Quiz
              </button>
              <button type="button" className="btn btn-primary" onClick={handleSubmitQuiz} disabled={submitting}>
                <CheckCircle2 size={15} /> {submitting ? 'Submitting...' : 'Submit Quiz'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
