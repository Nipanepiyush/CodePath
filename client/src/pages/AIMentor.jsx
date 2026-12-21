import { useState } from 'react';
import { Bot, Send, Sparkles, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const QUICK_PROMPTS = [
  'Explain Java OOP concepts in simple words',
  'Explain this code line by line: for (int i=0; i<5; i++)',
  'Why do I get NullPointerException in Java?',
  'What should I learn next based on my progress?',
];

function generateMentorReply(prompt, user) {
  const q = prompt.toLowerCase();
  if (q.includes('oop')) {
    return `Object-Oriented Programming (OOP) organizes code around **objects** rather than just functions:
1. **Encapsulation**: Bundling data (fields) and methods inside a class, keeping fields private.
2. **Inheritance**: A child class reuses properties and methods from a parent class (\`extends\`).
3. **Polymorphism**: One interface or method name behaving differently depending on the object.
4. **Abstraction**: Hiding complex implementation details and exposing only what's needed.`;
  }
  if (q.includes('line by line') || q.includes('for (')) {
    return `Here is a line-by-line breakdown of \`for (int i = 0; i < 5; i++)\`:
• \`int i = 0\` — Initializes loop counter \`i\` at 0 (runs once).
• \`i < 5\` — Condition checked before each iteration; loop continues while true.
• \`i++\` — Increments \`i\` by 1 after each loop body finishes.
Result: The loop runs 5 times with \`i = 0, 1, 2, 3, 4\`.`;
  }
  if (q.includes('nullpointer') || q.includes('error')) {
    return `A \`NullPointerException\` happens when you call a method or access a field on a variable whose value is \`null\`.
**How to fix it:**
• Initialize objects before using them (\`String name = "CodePath";\`).
• Check for \`null\` before calling methods: \`if (name != null) { ... }\`.`;
  }
  if (q.includes('next') || q.includes('recommend')) {
    return `Based on your ${user?.completedLessons?.length || 0} completed lessons and ${user?.skillLevel || 'Beginner'} level:
1. Finish the next chapter in your **Java Roadmap** (Conditionals & Loops).
2. Take a 5-question **AI Quiz** on Control Flow to lock in your understanding.
3. Try the **Two Sum Indices** problem in Coding Practice.`;
  }
  return `Great question! Here's a clear breakdown for "${prompt}":
• Break the problem into smaller inputs and expected outputs.
• Write a small test case first and trace variable values step by step.
• Ask me to explain a specific snippet line by line or suggest a practice quiz anytime!`;
}

export default function AIMentor() {
  const { user } = useAuth();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'm-1',
      sender: 'ai',
      text: `Hi ${user?.name || 'Student'}! I'm your CodePath AI Mentor. Ask me to explain concepts simply, walk through code line by line, debug errors, or recommend what to learn next.`,
    },
  ]);

  const sendPrompt = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: trimmed };
    const aiMsg = { id: `a-${Date.now() + 1}`, sender: 'ai', text: generateMentorReply(trimmed, user) };
    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setInput('');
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

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp}
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => sendPrompt(qp)}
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
          <button type="submit" className="btn btn-primary">
            <Send size={16} /> Send
          </button>
        </form>
      </section>
    </div>
  );
}
