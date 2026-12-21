import { useEffect, useState } from 'react';
import { Bot, Send, Sparkles, User, AlertTriangle, Plus, Copy, Check } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';

const QUICK_PROMPTS = [
  'Explain Java loops',
  'What is an array?',
  'Explain this code line by line: for (int i=0; i<5; i++)',
  'Help me understand NullPointerException',
];

function MessageContent({ text }) {
  const [copiedIdx, setCopiedIdx] = useState(null);
  const parts = text.split(/```([\s\S]*?)```/g);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      {parts.map((part, idx) => {
        if (idx % 2 === 1) {
          const code = part.replace(/^[a-z]+\n/i, '');
          return (
            <div key={idx} style={{ position: 'relative' }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  navigator.clipboard?.writeText(code);
                  setCopiedIdx(idx);
                  setTimeout(() => setCopiedIdx(null), 1500);
                }}
                style={{
                  position: 'absolute',
                  right: 6,
                  top: 6,
                  color: '#e2e8f0',
                  background: 'rgba(255,255,255,0.1)',
                }}
              >
                {copiedIdx === idx ? <Check size={13} /> : <Copy size={13} />}
              </button>
              <pre className="code-block" style={{ margin: 0 }}>{code}</pre>
            </div>
          );
        }
        return (
          <span key={idx} style={{ whiteSpace: 'pre-wrap' }}>
            {part}
          </span>
        );
      })}
    </div>
  );
}

export default function AIMentor() {
  const { user } = useAuth();
  const initialGreeting = {
    id: 'm-1',
    sender: 'ai',
    text: `Hi ${user?.name || 'Student'}! I'm your CodePath AI Mentor. Ask me to explain concepts simply, walk through code line by line, debug errors, or suggest what to learn next.`,
  };

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [aiConfigured, setAiConfigured] = useState(true);
  const [messages, setMessages] = useState([initialGreeting]);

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: 920 }}>
      <PageHeader
        title="AI Mentor"
        subtitle="Ask programming questions, debug errors, or request line-by-line explanations."
        actions={
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setMessages([initialGreeting])}
          >
            <Plus size={14} /> New Conversation
          </button>
        }
      />

      {!aiConfigured && (
        <div
          role="status"
          className="card"
          style={{
            background: 'var(--warning-bg)',
            borderColor: 'var(--warning-border)',
            color: '#b45309',
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            fontSize: '0.86rem',
          }}
        >
          <AlertTriangle size={17} />
          <span>
            AI provider is not configured on the backend yet. Set <code>AI_API_KEY</code> and{' '}
            <code>AI_MODEL</code> in <code>server/.env</code> to enable live AI responses.
          </span>
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp}
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => sendPrompt(qp)}
            disabled={sending}
          >
            <Sparkles size={13} color="var(--primary)" /> {qp}
          </button>
        ))}
      </div>

      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: 430 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.85rem', overflowY: 'auto', maxHeight: 460, paddingRight: 4 }}>
          {messages.map((m) => (
            <div
              key={m.id}
              style={{
                display: 'flex',
                gap: '0.7rem',
                alignItems: 'flex-start',
                flexDirection: m.sender === 'user' ? 'row-reverse' : 'row',
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: m.sender === 'ai' ? 'var(--primary)' : 'var(--text-primary)',
                  color: '#fff',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                {m.sender === 'ai' ? <Bot size={16} /> : <User size={16} />}
              </div>
              <div
                style={{
                  maxWidth: '78%',
                  padding: '0.8rem 0.95rem',
                  borderRadius: 'var(--radius-sm)',
                  background: m.sender === 'ai' ? 'var(--bg-main)' : 'var(--primary)',
                  color: m.sender === 'ai' ? 'var(--text-primary)' : '#ffffff',
                  border: m.sender === 'ai' ? '1px solid var(--border)' : 'none',
                  fontSize: '0.9rem',
                  lineHeight: 1.55,
                }}
              >
                <MessageContent text={m.text} />
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.6rem', borderTop: '1px solid var(--border)', paddingTop: '0.85rem' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Ask a programming question or paste an error..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label="Ask AI Mentor"
          />
          <button type="submit" className="btn btn-primary" disabled={sending}>
            <Send size={15} /> {sending ? 'Thinking...' : 'Send'}
          </button>
        </form>
      </section>
    </div>
  );
}
