import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Check, CheckCheck, Trash2, Send } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import { LoadingSkeleton } from '../components/LoadingSkeleton';

export default function Notifications() {
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    sendTestNotification,
  } = useNotifications();
  const [filter, setFilter] = useState('all');
  const [sendingTest, setSendingTest] = useState(false);

  const visible =
    filter === 'unread' ? notifications.filter((n) => !n.isRead) : notifications;

  const handleTest = async () => {
    setSendingTest(true);
    try {
      await sendTestNotification();
    } finally {
      setSendingTest(false);
    }
  };

  if (loading && notifications.length === 0) return <LoadingSkeleton rows={4} height={80} />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem', maxWidth: 880 }}>
      <PageHeader
        title="Notifications"
        subtitle="Stay on top of your daily reminders, achievements, and course updates."
        actions={
          <>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleTest} disabled={sendingTest}>
              <Send size={14} /> {sendingTest ? 'Sending...' : 'Send Test Reminder'}
            </button>
            {unreadCount > 0 && (
              <button type="button" className="btn btn-primary btn-sm" onClick={markAllAsRead}>
                <CheckCheck size={14} /> Mark All Read ({unreadCount})
              </button>
            )}
          </>
        }
      />

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button
          type="button"
          className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('all')}
        >
          All ({notifications.length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${filter === 'unread' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('unread')}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
          description="When you complete lessons, earn achievements, or receive daily reminders, they will appear here in real time."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {visible.map((n) => (
            <div
              key={n._id}
              className="card"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '1rem',
                background: n.isRead ? '#ffffff' : 'var(--primary-light)',
                borderColor: n.isRead ? 'var(--border)' : 'var(--primary-border)',
              }}
            >
              <div
                style={{ flex: 1, cursor: 'pointer' }}
                onClick={() => {
                  if (!n.isRead) markAsRead(n._id);
                  if (n.actionUrl) navigate(n.actionUrl);
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.94rem' }}>{n.title}</span>
                  {!n.isRead && <span className="badge badge-blue">Unread</span>}
                </div>
                <p style={{ margin: '0 0 0.35rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {n.message}
                </p>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {new Date(n.createdAt).toLocaleString()}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '0.35rem' }}>
                {!n.isRead && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => markAsRead(n._id)}
                    aria-label="Mark notification as read"
                  >
                    <Check size={14} /> Read
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--error)' }}
                  onClick={() => deleteNotification(n._id)}
                  aria-label="Delete notification"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
