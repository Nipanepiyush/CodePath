import { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  User,
  BarChart3,
  Settings,
  LogOut,
  Check,
  CheckCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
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
  { prefix: '/notifications', title: 'Notifications' },
  { prefix: '/profile', title: 'Student Profile' },
  { prefix: '/settings', title: 'Settings' },
];

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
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
        {/* Real-Time Notification Bell */}
        <div className="popover-menu">
          <button
            type="button"
            className="icon-btn"
            aria-label={`Notifications (${unreadCount} unread)`}
            aria-expanded={showNotifs}
            onClick={() => {
              setShowNotifs((v) => !v);
              setShowProfile(false);
            }}
          >
            <Bell size={17} />
            {unreadCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: -5,
                  right: -5,
                  minWidth: 18,
                  height: 18,
                  padding: '0 4px',
                  borderRadius: 999,
                  background: 'var(--primary)',
                  color: '#ffffff',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  display: 'grid',
                  placeItems: 'center',
                  border: '2px solid #ffffff',
                }}
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifs && (
            <div className="dropdown-panel" style={{ width: 340, padding: 0, overflow: 'hidden' }}>
              <div
                style={{
                  padding: '0.7rem 0.9rem',
                  borderBottom: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>Notifications</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', minHeight: 26 }}
                    onClick={markAllAsRead}
                  >
                    <CheckCheck size={13} /> Mark all read
                  </button>
                )}
              </div>

              <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                {notifications.length === 0 ? (
                  <div style={{ padding: '1.25rem', textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    You're all caught up! No notifications yet.
                  </div>
                ) : (
                  notifications.slice(0, 6).map((n) => (
                    <div
                      key={n._id}
                      style={{
                        padding: '0.75rem 0.9rem',
                        borderBottom: '1px solid var(--border)',
                        background: n.isRead ? '#ffffff' : 'var(--primary-light)',
                        display: 'flex',
                        gap: '0.6rem',
                        alignItems: 'flex-start',
                      }}
                    >
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: n.isRead ? 'transparent' : 'var(--primary)',
                          marginTop: 6,
                          flexShrink: 0,
                        }}
                      />
                      <div
                        style={{ flex: 1, cursor: 'pointer' }}
                        onClick={() => {
                          if (!n.isRead) markAsRead(n._id);
                          setShowNotifs(false);
                          if (n.actionUrl) navigate(n.actionUrl);
                        }}
                      >
                        <div style={{ fontWeight: 600, fontSize: '0.84rem', color: 'var(--text-primary)' }}>
                          {n.title}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                          {n.message}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>
                          {new Date(n.createdAt).toLocaleString()}
                        </div>
                      </div>
                      {!n.isRead && (
                        <button
                          type="button"
                          title="Mark as read"
                          aria-label="Mark as read"
                          onClick={() => markAsRead(n._id)}
                          style={{
                            border: 'none',
                            background: 'transparent',
                            color: 'var(--primary)',
                            cursor: 'pointer',
                            padding: 4,
                          }}
                        >
                          <Check size={14} />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>

              <div style={{ padding: '0.55rem', textAlign: 'center', borderTop: '1px solid var(--border)', background: 'var(--bg-main)' }}>
                <Link
                  to="/notifications"
                  onClick={() => setShowNotifs(false)}
                  style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--primary)' }}
                >
                  View all notifications
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Student Profile Trigger */}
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
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                style={{ width: 30, height: 30, borderRadius: '50%', objectFit: 'cover' }}
              />
            ) : (
              <div className="avatar-circle">{initials}</div>
            )}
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
                  navigate('/profile');
                }}
              >
                <User size={15} /> Student Profile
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
                <Settings size={15} /> Settings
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
