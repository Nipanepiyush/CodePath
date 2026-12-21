import { useEffect, useState, useRef } from 'react';
import {
  Camera,
  Trash2,
  Save,
  CheckCircle2,
  BookOpen,
  Award,
  Flame,
  Calendar,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import { LoadingSkeleton } from '../components/LoadingSkeleton';

export default function Profile() {
  const { user, updateProfile, refreshUser } = useAuth();
  const fileInputRef = useRef(null);

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState(user?.name || '');
  const [skillLevel, setSkillLevel] = useState(user?.skillLevel || 'Beginner');
  const [goal, setGoal] = useState(user?.goal || '');
  const [previewUrl, setPreviewUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/users/profile')
      .then(({ data }) => {
        setStats(data.stats);
        if (data.user) {
          setName(data.user.name || '');
          setSkillLevel(data.user.skillLevel || 'Beginner');
          setGoal(data.user.goal || '');
        }
      })
      .catch((err) => setError(err.message || 'Failed to load profile.'))
      .finally(() => setLoading(false));
  }, []);

  const handleFileSelect = (e) => {
    setError('');
    setMessage('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please select a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5 MB.');
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleUploadAvatar = async () => {
    if (!selectedFile) return;
    setUploadingAvatar(true);
    setError('');
    setMessage('');
    try {
      const formData = new FormData();
      formData.append('avatar', selectedFile);
      await api.post('/users/profile/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await refreshUser();
      setSelectedFile(null);
      setPreviewUrl('');
      setMessage('Profile picture updated successfully.');
    } catch (err) {
      setError(err.message || 'Failed to upload profile picture.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setUploadingAvatar(true);
    setError('');
    setMessage('');
    try {
      await api.delete('/users/profile/avatar');
      await refreshUser();
      setSelectedFile(null);
      setPreviewUrl('');
      setMessage('Profile picture removed.');
    } catch (err) {
      setError(err.message || 'Failed to remove profile picture.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setError('');
    setMessage('');
    try {
      await updateProfile({ name, skillLevel, goal });
      setMessage('Profile details updated.');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) return <LoadingSkeleton rows={4} height={100} />;

  const displayAvatar = previewUrl || user?.avatar;
  const initials = (user?.name || 'ST')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: 960 }}>
      <PageHeader
        title="Student Profile"
        subtitle="Manage your profile picture, learning stats, and personal details."
      />

      {error && (
        <div role="alert" className="card" style={{ background: 'var(--error-bg)', borderColor: 'var(--error-border)', color: 'var(--error)' }}>
          {error}
        </div>
      )}

      {message && (
        <div role="status" className="card" style={{ background: 'var(--success-bg)', borderColor: 'var(--success-border)', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <CheckCircle2 size={17} /> {message}
        </div>
      )}

      {/* Profile Header & Avatar Upload */}
      <section className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
          {displayAvatar ? (
            <img
              src={displayAvatar}
              alt={user?.name || 'Profile'}
              style={{
                width: 84,
                height: 84,
                borderRadius: '50%',
                objectFit: 'cover',
                border: '3px solid var(--primary-light)',
              }}
            />
          ) : (
            <div
              className="avatar-circle"
              style={{ width: 84, height: 84, fontSize: '1.65rem' }}
            >
              {initials}
            </div>
          )}

          <div>
            <h2 style={{ margin: '0 0 0.2rem', fontSize: '1.3rem' }}>{user?.name}</h2>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{user?.email}</div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
              <Calendar size={13} /> Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', alignItems: 'center' }}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileSelect}
            className="visually-hidden"
            aria-label="Choose profile image"
          />
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadingAvatar}
          >
            <Camera size={14} /> {user?.avatar ? 'Change Photo' : 'Upload Photo'}
          </button>

          {selectedFile && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleUploadAvatar}
              disabled={uploadingAvatar}
            >
              {uploadingAvatar ? 'Uploading...' : 'Save Photo'}
            </button>
          )}

          {user?.avatar && !selectedFile && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ color: 'var(--error)' }}
              onClick={handleRemoveAvatar}
              disabled={uploadingAvatar}
            >
              <Trash2 size={14} /> Remove
            </button>
          )}
        </div>
      </section>

      {/* Profile Stats */}
      <section className="stats-grid">
        <StatCard title="Enrolled Courses" value={stats?.enrolledCourses ?? 0} icon={BookOpen} tone="blue" />
        <StatCard title="Completed Lessons" value={stats?.completedLessons ?? 0} icon={CheckCircle2} tone="green" />
        <StatCard title="Learning Streak" value={`${stats?.learningStreak ?? 0} Days`} icon={Flame} tone="amber" />
        <StatCard title="Average Quiz Score" value={`${stats?.averageQuizScore ?? 0}%`} icon={Award} tone="neutral" />
      </section>

      {/* Editable Profile Form */}
      <form className="card" onSubmit={handleSaveProfile}>
        <h2 style={{ margin: '0 0 1rem', fontSize: '1.05rem' }}>Edit Profile Information</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
          <div className="form-field">
            <label htmlFor="profile-name">Full Name</label>
            <input
              id="profile-name"
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="profile-level">Skill Level</label>
            <select
              id="profile-level"
              className="form-select"
              value={skillLevel}
              onChange={(e) => setSkillLevel(e.target.value)}
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="profile-goal">Learning Goal</label>
          <input
            id="profile-goal"
            type="text"
            className="form-input"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="e.g., Master Java and Full-Stack MERN"
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={savingProfile}>
          <Save size={15} /> {savingProfile ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
