import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { QUIZ_BANK } from '../data/mockData';
import { useAuth } from '../context/AuthContext';

export default function QuizPractice() {
  const navigate = useNavigate();
  const { addQuizResult } = useAuth();

  const [language, setLanguage] = useState('Java');
  const [topic, setTopic] = useState('All Topics');
  const [difficulty, setDifficulty] = useState('Beginner');
  const [questionCount, setQuestionCount] = useState(5);
  const [questionType, setQuestionType] = useState('Mixed');

  const [activeQuiz, setActiveQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [generating, setGenerating] = useState(false);

  const handleGenerate = (e) => {
    e.preventDefault();
    setGenerating(true);

    setTimeout(() => {
      const pool = QUIZ_BANK.filter((q) => {
        const langMatch = language === 'All' || q.language === language;
        return langMatch;
      });
      const source = pool.length >= questionCount ? pool : QUIZ_BANK;
      const selected = [];
      for (let i = 0; i < questionCount; i++) {
        selected.push({ ...source[i % source.length], instanceId: `${i}-${source[i % source.length].id}` });
      }
      setActiveQuiz({
        language,
        topic,
        difficulty,
        questionType,
        questions: selected,
      });
      setAnswers({});
      setGenerating(false);
    }, 450);
  };

  const handleSubmitQuiz = () => {
    if (!activeQuiz) return;
    let correct = 0;
    const breakdown = activeQuiz.questions.map((q, idx) => {
      const userAnswer = answers[idx];
      const isCorrect = userAnswer === q.correctAnswer;
      if (isCorrect) correct += 1;
      return {
        ...q,
        userAnswer,
        isCorrect,
      };
    });

    const total = activeQuiz.questions.length;
    const score = Math.round((correct / total) * 100);
    const resultRecord = {
      id: `qr-${Date.now()}`,
      language: activeQuiz.language,
      topic: activeQuiz.topic,
      difficulty: activeQuiz.difficulty,
      score,
      total,
      correct,
      date: new Date().toISOString().slice(0, 10),
      breakdown,
    };

    addQuizResult(resultRecord);
    navigate('/quiz/result', { state: { result: resultRecord } });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: 920 }}>
      <div className="welcome-banner" style={{ marginBottom: 0 }}>
        <div>
          <h2>AI Quiz Generator</h2>
          <p>Generate tailored programming quizzes across multiple question types.</p>
        </div>
      </div>

      {!activeQuiz ? (
        <form className="card" onSubmit={handleGenerate}>
          <h3 style={{ margin: '0 0 1rem', fontSize: '1.08rem', color: 'var(--text-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={18} color="var(--primary-600)" /> Configure Your Quiz
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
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
            <Sparkles size={16} /> {generating ? 'Generating AI Quiz...' : 'Generate Quiz'}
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
            <div key={q.instanceId} className="card">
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
            <button type="button" className="btn btn-primary" onClick={handleSubmitQuiz}>
              <CheckCircle2 size={16} /> Submit Quiz <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
