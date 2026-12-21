import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, CheckCircle2, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';

export default function Settings() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || '');
  const [goal, setGoal] = useState(user?.goal || '');
  const [skillLevel, setSkillLevel] = useState(user?.skillLevel || 'Beginner');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await updateProfile({ name, goal, skillLevel });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: 680 }}>
      <PageHeader
        title="Settings"
        subtitle="Manage your student profile, learning preferences, and session."
      />

      <form className="card" onSubmit={handleSubmit}>
        <h2 style={{ margin: '0 0 1rem', fontSize: '1.05rem' }}>Student Profile</h2>
        {error && (
          <div role="alert" style={{ background: 'var(--error-bg)', color: 'var(--error)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.85rem' }}>
            {error}
          </div>
        )}

        <div className="form-field">
          <label htmlFor="settings-name">Full Name</label>
          <input
            id="settings-name"
            type="text"
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="settings-email">Email Address</label>
          <input
            id="settings-email"
            type="email"
            className="form-input"
            value={user?.email || ''}
            disabled
            style={{ background: 'var(--bg-main)' }}
          />
        </div>

        <div className="form-field">
          <label htmlFor="settings-level">Skill Level</label>
          <select
            id="settings-level"
            className="form-select"
            value={skillLevel}
            onChange={(e) => setSkillLevel(e.target.value)}
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="settings-goal">Learning Goal</label>
          <input
            id="settings-goal"
            type="text"
            className="form-input"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="e.g., Master Java and Full-Stack MERN"
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={15} /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
          {saved && (
            <span role="status" style={{ color: 'var(--success)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.88rem' }}>
              <CheckCircle2 size={16} /> Profile saved!
            </span>
          )}
        </div>
      </form>

      <section className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ margin: '0 0 0.25rem', fontSize: '1rem' }}>Session</h2>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Sign out of your CodePath account on this device.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={handleLogout}>
          <LogOut size={15} /> Logout
        </button>
      </section>
    </div>
  );
}
