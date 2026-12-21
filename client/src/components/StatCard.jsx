export default function StatCard({ title, value, subtitle, icon: Icon, tone = 'blue' }) {
  const toneMap = {
    blue: { bg: '#2563eb', soft: '#eff6ff', text: '#2563eb' },
    purple: { bg: '#7c3aed', soft: '#ede9fe', text: '#7c3aed' },
    green: { bg: '#16a34a', soft: '#dcfce7', text: '#16a34a' },
    amber: { bg: '#f59e0b', soft: '#fef3c7', text: '#d97706' },
  };
  const palette = toneMap[tone] || toneMap.blue;

  return (
    <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
      <div>
        <div style={{ fontSize: '0.84rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '0.45rem' }}>
          {title}
        </div>
        <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-navy)', lineHeight: 1.15 }}>
          {value}
        </div>
        {subtitle && (
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
            {subtitle}
          </div>
        )}
      </div>
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: 12,
          backgroundColor: palette.bg,
          color: '#ffffff',
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
          boxShadow: '0 4px 10px rgba(15, 23, 42, 0.12)',
        }}
      >
        {Icon && <Icon size={20} />}
      </div>
    </div>
  );
}
