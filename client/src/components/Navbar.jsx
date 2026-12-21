import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  User,
  BarChart3,
  Settings,
  LogOut,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [courses, setCourses] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    api
      .get('/courses')
      .then(({ data }) => setCourses(data.courses || []))
      .catch(() => {});
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results = [];
    for (const course of courses) {
      if (course.title.toLowerCase().includes(q) || course.category.toLowerCase().includes(q)) {
        results.push({ type: 'Course', title: course.title, sub: course.difficulty, to: `/courses/${course.slug || course._id}` });
      }
      for (const ch of course.chapters || []) {
        if (ch.title.toLowerCase().includes(q)) {
          results.push({ type: 'Chapter', title: ch.title, sub: course.title, to: `/courses/${course.slug || course._id}` });
        }
      }
    }
    return results.slice(0, 6);
  }, [query, courses]);

  const initials = (user?.name || 'ST')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="top-navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <search className="search-box">
          <div className="search-input-wrap">
            <Search size={16} color="#64748b" />
            <input
              type="search"
              placeholder="Search courses, Java, Python, chapters..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSearch(true);
              }}
              onFocus={() => setShowSearch(true)}
              onBlur={() => setTimeout(() => setShowSearch(false), 180)}
              aria-label="Search courses and chapters"
            />
          </div>

          {showSearch && query.trim() && (
            <div className="search-dropdown">
              {searchResults.length > 0 ? (
                searchResults.map((item, idx) => (
                  <div
                    key={idx}
                    className="search-result-item"
                    onMouseDown={() => {
                      navigate(item.to);
                      setQuery('');
                      setShowSearch(false);
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{item.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.sub}</div>
                    </div>
                    <span className="badge badge-blue">{item.type}</span>
                  </div>
                ))
              ) : (
                <div style={{ padding: '0.75rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  No matching courses found.
                </div>
              )}
            </div>
          )}
        </search>
      </div>

      <div className="navbar-right">
        <div className="popover-menu">
          <button
            type="button"
            className="icon-btn"
            aria-label="Notifications"
            aria-expanded={showNotifs}
            onClick={() => {
              setShowNotifs((v) => !v);
              setShowProfile(false);
            }}
          >
            <Bell size={18} />
            <span className="notif-dot" />
          </button>

          {showNotifs && (
            <div className="dropdown-panel" style={{ width: 290 }}>
              <div style={{ padding: '0.45rem 0.75rem', fontWeight: 700, fontSize: '0.88rem', borderBottom: '1px solid var(--border-color)' }}>
                Notifications
              </div>
              <div style={{ padding: '0.5rem 0.25rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', padding: '0.45rem 0.5rem', fontSize: '0.82rem' }}>
                  <CheckCircle2 size={16} color="var(--success-600)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>Current coding streak: {user?.streak || 0} day(s).</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', padding: '0.45rem 0.5rem', fontSize: '0.82rem' }}>
                  <CheckCircle2 size={16} color="var(--primary-600)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>Your progress is synced with CodePath database.</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="popover-menu">
          <button
            type="button"
            className="profile-trigger"
            aria-expanded={showProfile}
            onClick={() => {
              setShowProfile((v) => !v);
              setShowNotifs(false);
            }}
          >
            <div className="avatar-circle">{initials}</div>
            <div className="profile-meta">
              <div className="profile-name">{user?.name || 'Student'}</div>
              <div className="profile-role">{user?.skillLevel || 'Beginner'} Student</div>
            </div>
            <ChevronDown size={15} color="#64748b" />
          </button>

          {showProfile && (
            <div className="dropdown-panel">
              <div style={{ padding: '0.5rem 0.75rem', borderBottom: '1px solid var(--border-color)', marginBottom: '0.25rem' }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{user?.name}</div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{user?.email}</div>
              </div>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setShowProfile(false);
                  navigate('/settings');
                }}
              >
                <User size={16} /> Profile & Settings
              </button>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setShowProfile(false);
                  navigate('/analytics');
                }}
              >
                <BarChart3 size={16} /> Progress Analytics
              </button>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setShowProfile(false);
                  navigate('/settings');
                }}
              >
                <Settings size={16} /> Preferences
              </button>
              <button
                type="button"
                className="dropdown-item danger"
                onClick={async () => {
                  await logout();
                  navigate('/login');
                }}
              >
                <LogOut size={16} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
