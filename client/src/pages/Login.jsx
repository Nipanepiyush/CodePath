import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Eye, EyeOff, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-split">
      {/* Left Brand Panel */}
      <aside className="auth-brand-panel">
        <Link to="/" className="brand-link">
          <div className="brand-mark" style={{ background: 'rgba(255,255,255,0.16)' }}>
            <GraduationCap size={20} />
          </div>
          <div>
            <span className="brand-name" style={{ color: '#ffffff' }}>CodePath</span>
            <span className="brand-tagline" style={{ color: 'rgba(255,255,255,0.75)' }}>
              Learn smarter. Code better. Progress further.
            </span>
          </div>
        </Link>

        <div style={{ maxWidth: 420 }}>
          <h2 style={{ color: '#ffffff', fontSize: '1.85rem', margin: '0 0 1rem', lineHeight: 1.25 }}>
            Structured programming mastery for students.
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', color: 'rgba(255,255,255,0.86)', fontSize: '0.92rem' }}>
            {[
              'Step-by-step roadmaps from C & Java to MERN',
              'AI-generated quizzes with instant explanations',
              'Real-time progress and coding streak tracking',
            ].map((item, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <CheckCircle2 size={17} color="#93c5fd" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.65)' }}>
          © {new Date().getFullYear()} CodePath Learning Platform
        </div>
      </aside>

      {/* Right Form Panel */}
      <main className="auth-form-panel">
        <div className="card" style={{ width: '100%', maxWidth: 420, padding: '2rem', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.45rem' }}>Welcome back</h1>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Sign in to continue your programming roadmap.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              style={{
                background: 'var(--error-bg)',
                border: '1px solid var(--error-border)',
                color: 'var(--error)',
                padding: '0.7rem 0.85rem',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
                marginBottom: '1rem',
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} method="POST">
            <div className="form-field">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                name="email"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <span className="field-error">Please enter a valid email address.</span>
            </div>

            <div className="form-field">
              <label htmlFor="login-password">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  minLength={6}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingRight: '2.75rem' }}
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    padding: 4,
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'} <ArrowRight size={16} />
            </button>
          </form>

          <p style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            New to CodePath?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Create a student account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
