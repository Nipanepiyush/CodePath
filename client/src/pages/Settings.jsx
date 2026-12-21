import { useState } from 'react';
import { Save, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Settings() {
  const { user, updateUserState } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [goal, setGoal] = useState(user?.goal || '');
  const [skillLevel, setSkillLevel] = useState(user?.skillLevel || 'Beginner');
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    updateUserState({ name, goal, skillLevel });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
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
          <button type="submit" className="btn btn-primary">
            <Save size={16} /> Save Changes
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
