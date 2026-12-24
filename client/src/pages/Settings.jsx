import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, CheckCircle2, LogOut, BellRing } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import PageHeader from '../components/PageHeader';

const TIMEZONES = [
  'UTC',
  'Asia/Kolkata',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Singapore',
  'Australia/Sydney',
];

export default function Settings() {
  const { user, updateProfile, logout } = useAuth();
  const { enableBrowserPush, disableBrowserPush } = useNotifications();
  const navigate = useNavigate();

  const detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const prefs = user?.notificationPreferences || {};

  const [name, setName] = useState(user?.name || '');
  const [goal, setGoal] = useState(user?.goal || '');
  const [skillLevel, setSkillLevel] = useState(user?.skillLevel || 'Beginner');

  const [dailyReminderEnabled, setDailyReminderEnabled] = useState(prefs.dailyReminderEnabled ?? true);
  const [reminderTime, setReminderTime] = useState(prefs.reminderTime || '19:00');
  const [timezone, setTimezone] = useState(prefs.timezone || detectedTz);
  const [achievementNotifications, setAchievementNotifications] = useState(prefs.achievementNotifications ?? true);
  const [courseUpdateNotifications, setCourseUpdateNotifications] = useState(prefs.courseUpdateNotifications ?? true);
  const [emailStreakReminders, setEmailStreakReminders] = useState(prefs.emailStreakReminders ?? true);

  const [pushLoading, setPushLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const browserPermission =
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported';

  const handleToggleBrowserPush = async () => {
    setPushLoading(true);
    setError('');
    try {
      if (prefs.browserPushEnabled) {
        await disableBrowserPush();
      } else {
        await enableBrowserPush();
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message || 'Could not update browser push settings.');
    } finally {
      setPushLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await updateProfile({
        name,
        goal,
        skillLevel,
        notificationPreferences: {
          dailyReminderEnabled,
          reminderTime,
          timezone,
          achievementNotifications,
          courseUpdateNotifications,
          emailStreakReminders,
        },
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: 720 }}>
      <PageHeader
        title="Settings"
        subtitle="Manage your profile, notification preferences, daily reminder schedule, and session."
      />

      {error && (
        <div role="alert" className="card" style={{ background: 'var(--error-bg)', borderColor: 'var(--error-border)', color: 'var(--error)', fontSize: '0.86rem' }}>
          {error}
        </div>
      )}

      {saved && (
        <div role="status" className="card" style={{ background: 'var(--success-bg)', borderColor: 'var(--success-border)', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.88rem' }}>
          <CheckCircle2 size={16} /> Settings saved to your account!
        </div>
      )}

      <form className="card" onSubmit={handleSubmit}>
        <h2 style={{ margin: '0 0 1rem', fontSize: '1.05rem' }}>Student Profile</h2>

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

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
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
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '1.25rem 0' }} />

        <h2 style={{ margin: '0 0 0.85rem', fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 7 }}>
          <BellRing size={17} color="var(--primary)" /> Notification & Reminder Preferences
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.15rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 500 }}>
            <span>Daily learning reminder</span>
            <input
              type="checkbox"
              checked={dailyReminderEnabled}
              onChange={(e) => setDailyReminderEnabled(e.target.checked)}
              style={{ width: 18, height: 18, accentColor: 'var(--primary)' }}
            />
          </label>

          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 500 }}>
            <span>Achievement & quiz completion notifications</span>
            <input
              type="checkbox"
              checked={achievementNotifications}
              onChange={(e) => setAchievementNotifications(e.target.checked)}
              style={{ width: 18, height: 18, accentColor: 'var(--primary)' }}
            />
          </label>

          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 500 }}>
            <span>Course & enrollment updates</span>
            <input
              type="checkbox"
              checked={courseUpdateNotifications}
              onChange={(e) => setCourseUpdateNotifications(e.target.checked)}
              style={{ width: 18, height: 18, accentColor: 'var(--primary)' }}
            />
          </label>

          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 500 }}>
            <span>15-hour streak inactivity email reminders</span>
            <input
              type="checkbox"
              checked={emailStreakReminders}
              onChange={(e) => setEmailStreakReminders(e.target.checked)}
              style={{ width: 18, height: 18, accentColor: 'var(--primary)' }}
            />
          </label>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <div className="form-field">
            <label htmlFor="reminder-time">Preferred Reminder Time</label>
            <input
              id="reminder-time"
              type="time"
              className="form-input"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
              disabled={!dailyReminderEnabled}
            />
          </div>

          <div className="form-field">
            <label htmlFor="reminder-tz">Time Zone</label>
            <select
              id="reminder-tz"
              className="form-select"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              disabled={!dailyReminderEnabled}
            >
              {!TIMEZONES.includes(timezone) && <option value={timezone}>{timezone}</option>}
              {TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-main)', border: '1px solid var(--border)', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Browser Push Notifications</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Permission status: <strong>{browserPermission}</strong>
            </div>
          </div>
          <button
            type="button"
            className={`btn btn-sm ${prefs.browserPushEnabled ? 'btn-secondary' : 'btn-primary'}`}
            onClick={handleToggleBrowserPush}
            disabled={pushLoading}
          >
            {pushLoading
              ? 'Updating...'
              : prefs.browserPushEnabled
              ? 'Disable Browser Push'
              : 'Enable Browser Push'}
          </button>
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          <Save size={15} /> {saving ? 'Saving...' : 'Save Preferences'}
        </button>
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
