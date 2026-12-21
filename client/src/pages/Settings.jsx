import { useState } from 'react';
import { Save, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Settings() {
  const { user, updateProfile } = useAuth();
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: 680 }}>
      <div className="welcome-banner" style={{ marginBottom: 0 }}>
        <div>
          <h2>Account Settings</h2>
          <p>Update your student profile, skill level, and learning goals.</p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        {error && (
          <div role="alert" style={{ background: 'var(--danger-50)', color: 'var(--danger-600)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.86rem' }}>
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
            style={{ background: 'var(--bg-subtle)' }}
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
            <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
          {saved && (
            <span role="status" style={{ color: 'var(--success-600)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.9rem' }}>
              <CheckCircle2 size={16} /> Profile saved!
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
