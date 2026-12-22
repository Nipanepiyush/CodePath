import { useEffect, useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { validatePasswordResetToken, resetPasswordWithToken } from '../services/authService';
import BrandLogo from '../components/BrandLogo';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const [checkingToken, setCheckingToken] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    let active = true;
    if (!token) {
      setCheckingToken(false);
      setTokenValid(false);
      setError('Missing password reset token. Please request a new reset link.');
      return;
    }

    (async () => {
      try {
        await validatePasswordResetToken(token);
        if (active) setTokenValid(true);
      } catch (err) {
        if (active) {
          setTokenValid(false);
          setError(err.message || 'Invalid or expired password reset link.');
        }
      } finally {
        if (active) setCheckingToken(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setError('Password must be at least 8 characters and include both a letter and a number.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await resetPasswordWithToken({ token, password, confirmPassword });
      setDone(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.message || 'Password reset failed.');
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
            <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.4rem' }}>Set new password</h1>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Choose a strong password (8+ characters with a letter and a number).
            </p>
          </div>

          {checkingToken ? (
            <div style={{ padding: '1.25rem 0', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Verifying reset link...
            </div>
          ) : !tokenValid ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div
                role="alert"
                style={{
                  background: 'var(--error-bg)',
                  border: '1px solid var(--error-border)',
                  color: 'var(--error)',
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.86rem',
                  display: 'flex',
                  gap: '0.5rem',
                  alignItems: 'flex-start',
                }}
              >
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{error}</span>
              </div>
              <Link to="/forgot-password" className="btn btn-primary" style={{ width: '100%' }}>
                Request New Reset Link
              </Link>
              <Link to="/login" className="btn btn-ghost btn-sm" style={{ alignSelf: 'center' }}>
                <ArrowLeft size={14} /> Back to Login
              </Link>
            </div>
          ) : done ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div
                role="status"
                style={{
                  background: 'var(--success-bg)',
                  border: '1px solid var(--success-border)',
                  color: 'var(--success)',
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.88rem',
                  display: 'flex',
                  gap: '0.5rem',
                  alignItems: 'center',
                }}
              >
                <CheckCircle2 size={18} />
                <span>Password updated! Redirecting to Sign In...</span>
              </div>
              <Link to="/login" className="btn btn-primary" style={{ width: '100%' }}>
                Go to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} method="POST">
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

              <div className="form-field">
                <label htmlFor="reset-password">New Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="reset-password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input"
                    placeholder="Min 8 chars, letter + number"
                    autoComplete="new-password"
                    minLength={8}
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

              <div className="form-field">
                <label htmlFor="reset-confirm">Confirm New Password</label>
                <input
                  id="reset-confirm"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Re-enter new password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
                {loading ? 'Updating Password...' : 'Reset Password'} <ArrowRight size={16} />
              </button>

              <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  <ArrowLeft size={14} /> Back to Login
                </Link>
              </div>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
