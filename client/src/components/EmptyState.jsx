export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div
      className="card"
      style={{
        textAlign: 'center',
        padding: '2.25rem 1.5rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.65rem',
      }}
    >
      {Icon && (
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: 'var(--primary-light)',
            color: 'var(--primary)',
            display: 'grid',
            placeItems: 'center',
            marginBottom: '0.25rem',
          }}
        >
          <Icon size={22} />
        </div>
      )}
      <h3 style={{ margin: 0, fontSize: '1.02rem' }}>{title}</h3>
      <p style={{ margin: 0, maxWidth: 420, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
        {description}
      </p>
      {action && <div style={{ marginTop: '0.5rem' }}>{action}</div>}
    </div>
  );
}
