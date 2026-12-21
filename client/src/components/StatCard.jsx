export default function StatCard({ title, value, subtitle, icon: Icon, tone = 'blue' }) {
  const toneMap = {
    blue: { bg: 'var(--primary-light)', text: 'var(--primary)' },
    green: { bg: 'var(--success-bg)', text: 'var(--success)' },
    amber: { bg: 'var(--warning-bg)', text: '#d97706' },
    neutral: { bg: 'var(--bg-subtle)', text: 'var(--text-primary)' },
  };
  const palette = toneMap[tone] || toneMap.blue;

  return (
    <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
      <div>
        <div style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
          {title}
        </div>
        <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.15, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          {value}
        </div>
        {subtitle && (
          <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
            {subtitle}
          </div>
        )}
      </div>
      {Icon && (
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 10,
            backgroundColor: palette.bg,
            color: palette.text,
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
          }}
        >
          <Icon size={18} />
        </div>
      )}
    </div>
  );
}
