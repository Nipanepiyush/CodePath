import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Compass,
  Map,
  Sparkles,
  Code2,
  Bot,
  BarChart3,
  Settings,
  LogOut,
  X,
  Bell,
  User,
  Award,
  CheckSquare,
  Library,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './BrandLogo';

const LEARN_NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/my-learning', label: 'My Learning', icon: BookOpen },
  { to: '/courses', label: 'Explore Courses', icon: Compass },
  { to: '/roadmap', label: 'Learning Roadmap', icon: Map },
  { to: '/books', label: 'Book Library', icon: Library },
];

const PRACTICE_NAV = [
  { to: '/mcq-practice', label: 'MCQ Question Bank', icon: CheckSquare },
  { to: '/quiz', label: 'Quiz Practice', icon: Sparkles },
  { to: '/coding', label: 'Coding Puzzles', icon: Code2 },
  { to: '/mastery', label: 'Mastery & Levels', icon: Award },
  { to: '/ai-mentor', label: 'AI Tutor', icon: Bot },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials = (user?.name || 'ST')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary Sidebar">
        <div className="sidebar-header">
          <NavLink to="/" className="brand-link" onClick={onClose}>
            <BrandLogo size={32} showTagline />
          </NavLink>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Learning</div>
          {LEARN_NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}

          <div className="sidebar-section-label">Practice & AI</div>
          {PRACTICE_NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}

          <div className="sidebar-section-label">Account</div>
          <NavLink
            to="/profile"
            onClick={onClose}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <User size={17} />
            <span>Profile</span>
          </NavLink>
          <NavLink
            to="/notifications"
            onClick={onClose}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Bell size={17} />
            <span>Notifications</span>
          </NavLink>
          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Settings size={17} />
            <span>Settings</span>
          </NavLink>
          {user?.role === 'admin' && (
            <NavLink
              to="/admin/references"
              onClick={onClose}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <ShieldCheck size={17} />
              <span>Manage References</span>
            </NavLink>
          )}
        </nav>

        <div className="sidebar-footer">
          <NavLink
            to="/profile"
            onClick={onClose}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              padding: '0.45rem 0.6rem',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '0.25rem',
            }}
          >
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
              />
            ) : (
              <div className="avatar-circle" style={{ width: 32, height: 32, flexShrink: 0 }}>
                {initials}
              </div>
            )}
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.name || 'Student'}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.skillLevel || 'Beginner'}
              </div>
            </div>
          </NavLink>

          <button type="button" className="nav-item" onClick={handleLogout}>
            <LogOut size={17} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
