import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';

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
    <div className="auth-page">
      <header
        style={{
          width: '100%',
          background: 'rgba(255, 255, 255, 0.92)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div
          style={{
            padding: '0.95rem 1.5rem',
            maxWidth: 1120,
            width: '100%',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <Link to="/" className="brand-link">
            <BrandLogo size={36} />
          </Link>

          <nav
            aria-label="Preview Navigation"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1.5rem',
              fontSize: '0.88rem',
              fontWeight: 600,
              color: 'var(--text-secondary)',
            }}
          >
            {['Home', 'Achievements', 'Score', 'Profile'].map((item) => (
              <span
                key={item}
                role="link"
                aria-disabled="true"
                style={{ cursor: 'default', userSelect: 'none' }}
              >
                {item}
              </span>
            ))}
          </nav>
        </div>
      </header>

      <main className="auth-shell">
        {/* Left Value Showcase */}
        <section className="auth-showcase" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <span className="badge badge-blue" style={{ alignSelf: 'flex-start' }}>
            <Sparkles size={13} /> 8-Level Guided Programming Engine
          </span>

          <h1 style={{ margin: 0, fontSize: 'clamp(1.85rem, 3.2vw, 2.5rem)', lineHeight: 1.18 }}>
            Learn smarter. Build real coding mastery.
          </h1>

          <p style={{ margin: 0, fontSize: '1rem', color: 'var(--text-secondary)', lineHeight: 1.65, maxWidth: 460 }}>
            Continue your structured roadmaps, practice with validated MCQs and coding puzzles, and get guided hints from your AI Tutor.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.92rem', color: 'var(--text-primary)', fontWeight: 500 }}>
            {[
              'Ultra Beginner to Extreme curriculum across 9 languages',
              'Real-time mastery tracking & personalized recommendations',
              'Interactive 7-section lessons with theory, diagrams & examples',
            ].map((item, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <CheckCircle2 size={18} color="var(--milky-green)" style={{ flexShrink: 0 }} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Right Elevated Auth Card */}
        <section className="auth-card">
          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <Link to="/login" className="auth-tab active" role="tab" aria-selected="true">
              Sign In
            </Link>
            <Link to="/register" className="auth-tab" role="tab" aria-selected="false">
              Create Account
            </Link>
          </div>

          <div style={{ marginBottom: '1.35rem' }}>
            <h2 style={{ margin: '0 0 0.3rem', fontSize: '1.4rem' }}>Welcome back</h2>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Enter your credentials to access your learning workspace.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              style={{
                background: 'var(--error-bg)',
                border: '1px solid var(--error-border)',
                color: 'var(--error)',
                padding: '0.72rem 0.9rem',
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label htmlFor="login-password">Password</label>
                <Link to="/forgot-password" style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--primary)' }}>
                  Forgot password?
                </Link>
              </div>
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
                    right: 10,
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

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: '0.25rem' }} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'} <ArrowRight size={16} />
            </button>
          </form>

          <p style={{ marginTop: '1.35rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Don&apos;t have an account?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Create one for free
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
