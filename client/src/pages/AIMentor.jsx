import { useEffect, useState } from 'react';
import { Bot, Send, Sparkles, User, AlertTriangle } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const QUICK_PROMPTS = [
  'Explain Java OOP concepts in simple words',
  'Explain this code line by line: for (int i=0; i<5; i++)',
  'Why do I get NullPointerException in Java?',
  'What should I learn next based on my progress?',
];

export default function AIMentor() {
  const { user } = useAuth();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [aiConfigured, setAiConfigured] = useState(true);
  const [messages, setMessages] = useState([
    {
      id: 'm-1',
      sender: 'ai',
      text: `Hi ${user?.name || 'Student'}! I'm your CodePath AI Mentor. Ask me to explain concepts simply, walk through code line by line, debug errors, or suggest what to learn next.`,
    },
  ]);

  useEffect(() => {
    api
      .get('/ai/status')
      .then(({ data }) => setAiConfigured(Boolean(data.configured)))
      .catch(() => setAiConfigured(false));
  }, []);

  const sendPrompt = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const { data } = await api.post('/ai/chat', { message: trimmed });
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, sender: 'ai', text: data.reply },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          sender: 'ai',
          text: `Error: ${err.message || 'AI Mentor is currently unavailable.'}`,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendPrompt(input);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: 960 }}>
      <div className="welcome-banner" style={{ marginBottom: 0 }}>
        <div>
          <h2>AI Mentor</h2>
          <p>24/7 programming tutor for clear explanations, debugging help, and next steps.</p>
        </div>
      </div>

      {!aiConfigured && (
        <div
          role="status"
          className="card"
          style={{
            background: 'var(--warning-50)',
            color: 'var(--warning-600)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
          }}
        >
          <AlertTriangle size={18} />
          <span>
            AI provider is not configured on the backend yet. Set <code>AI_API_KEY</code> and{' '}
            <code>AI_MODEL</code> in <code>server/.env</code> to enable live AI responses.
          </span>
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp}
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => sendPrompt(qp)}
            disabled={sending}
          >
            <Sparkles size={14} color="var(--primary-600)" /> {qp}
          </button>
        ))}
      </div>

      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: 420 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.85rem', overflowY: 'auto', maxHeight: 460, paddingRight: 4 }}>
          {messages.map((m) => (
            <div
              key={m.id}
              style={{
                display: 'flex',
                gap: '0.75rem',
                alignItems: 'flex-start',
                flexDirection: m.sender === 'user' ? 'row-reverse' : 'row',
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: m.sender === 'ai' ? 'var(--primary-600)' : 'var(--text-navy)',
                  color: '#fff',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                {m.sender === 'ai' ? <Bot size={18} /> : <User size={18} />}
              </div>
              <div
                style={{
                  maxWidth: '78%',
                  padding: '0.85rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  background: m.sender === 'ai' ? 'var(--bg-subtle)' : 'var(--primary-600)',
                  color: m.sender === 'ai' ? 'var(--text-primary)' : '#ffffff',
                  border: m.sender === 'ai' ? '1px solid var(--border-color)' : 'none',
                  whiteSpace: 'pre-wrap',
                  fontSize: '0.92rem',
                  lineHeight: 1.55,
                }}
              >
                {m.text}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.65rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.9rem' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Ask a programming question or paste an error..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label="Ask AI Mentor"
          />
          <button type="submit" className="btn btn-primary" disabled={sending}>
            <Send size={16} /> {sending ? 'Thinking...' : 'Send'}
          </button>
        </form>
      </section>
    </div>
  );
}
