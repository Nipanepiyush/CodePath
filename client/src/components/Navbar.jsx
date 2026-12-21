import { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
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

const ROUTE_TITLES = [
  { prefix: '/dashboard', title: 'Overview' },
  { prefix: '/my-learning', title: 'My Learning' },
  { prefix: '/courses', title: 'Courses' },
  { prefix: '/roadmap', title: 'Learning Roadmap' },
  { prefix: '/lessons', title: 'Lesson Reader' },
  { prefix: '/quiz', title: 'Quiz Practice' },
  { prefix: '/coding', title: 'Coding Practice' },
  { prefix: '/ai-mentor', title: 'AI Mentor' },
  { prefix: '/analytics', title: 'Analytics' },
  { prefix: '/settings', title: 'Settings' },
];

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [courses, setCourses] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const pageTitle =
    ROUTE_TITLES.find((r) => location.pathname.startsWith(r.prefix))?.title || 'CodePath';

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
          <Menu size={19} />
        </button>

        <span className="navbar-breadcrumb">{pageTitle}</span>

        <search className="search-box">
          <div className="search-input-wrap">
            <Search size={15} color="var(--text-muted)" />
            <input
              type="search"
              placeholder="Search courses or chapters..."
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
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{item.sub}</div>
                    </div>
                    <span className="badge badge-blue">{item.type}</span>
                  </div>
                ))
              ) : (
                <div style={{ padding: '0.7rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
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
            <Bell size={17} />
            <span className="notif-dot" />
          </button>

          {showNotifs && (
            <div className="dropdown-panel" style={{ width: 280 }}>
              <div style={{ padding: '0.45rem 0.65rem', fontWeight: 700, fontSize: '0.84rem', borderBottom: '1px solid var(--border)' }}>
                Notifications
              </div>
              <div style={{ padding: '0.4rem 0.2rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', padding: '0.4rem 0.45rem', fontSize: '0.81rem' }}>
                  <CheckCircle2 size={15} color="var(--success)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>Current coding streak: {user?.streak || 0} day(s).</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', padding: '0.4rem 0.45rem', fontSize: '0.81rem' }}>
                  <CheckCircle2 size={15} color="var(--primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>Progress synced with CodePath database.</span>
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
              <div className="profile-role">{user?.skillLevel || 'Beginner'}</div>
            </div>
            <ChevronDown size={14} color="var(--text-secondary)" />
          </button>

          {showProfile && (
            <div className="dropdown-panel">
              <div style={{ padding: '0.45rem 0.65rem', borderBottom: '1px solid var(--border)', marginBottom: '0.2rem' }}>
                <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{user?.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{user?.email}</div>
              </div>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setShowProfile(false);
                  navigate('/settings');
                }}
              >
                <User size={15} /> Profile & Settings
              </button>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setShowProfile(false);
                  navigate('/analytics');
                }}
              >
                <BarChart3 size={15} /> Analytics
              </button>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setShowProfile(false);
                  navigate('/settings');
                }}
              >
                <Settings size={15} /> Preferences
              </button>
              <button
                type="button"
                className="dropdown-item danger"
                onClick={async () => {
                  await logout();
                  navigate('/login');
                }}
              >
                <LogOut size={15} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
