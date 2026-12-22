import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { requestPasswordReset } from '../services/authService';
import BrandLogo from '../components/BrandLogo';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    const trimmed = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const data = await requestPasswordReset(trimmed);
      setSuccessMessage(
        data.message || 'If an account with that email exists, a password reset email has been sent.'
      );
    } catch (err) {
      setError(err.message || 'Could not send password reset email.');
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
          }}
        >
          <Link to="/" className="brand-link">
            <BrandLogo size={36} />
          </Link>
        </div>
      </header>

      <main style={{ flex: 1, display: 'grid', placeItems: 'center', padding: '2rem 1rem' }}>
        <section className="auth-card" style={{ width: '100%', maxWidth: 440 }}>
          <div style={{ marginBottom: '1.25rem' }}>
            <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.4rem' }}>Forgot password?</h1>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Enter your registered email address and we&apos;ll send you a secure reset link.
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

          {successMessage ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div
                role="status"
                style={{
                  background: 'var(--success-bg)',
                  border: '1px solid var(--success-border)',
                  color: 'var(--success)',
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.86rem',
                  display: 'flex',
                  gap: '0.55rem',
                  alignItems: 'flex-start',
                }}
              >
                <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{successMessage} Check your inbox (and spam folder) — the link expires in 15 minutes.</span>
              </div>

              <Link to="/login" className="btn btn-primary" style={{ width: '100%' }}>
                <ArrowLeft size={15} /> Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} method="POST">
              <div className="form-field">
                <label htmlFor="forgot-email">Email address</label>
                <input
                  id="forgot-email"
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

              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
                <Mail size={16} /> {loading ? 'Sending Email...' : 'Send Reset Link'} <ArrowRight size={16} />
              </button>
            </form>
          )}

          <div style={{ marginTop: '1.25rem', textAlign: 'center' }}>
            <Link to="/login" className="btn btn-ghost btn-sm">
              <ArrowLeft size={14} /> Back to Login
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
