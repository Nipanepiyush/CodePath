export default function PageHeader({ title, subtitle, breadcrumb, actions }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '0.25rem',
      }}
    >
      <div>
        {breadcrumb && (
          <div style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--primary)', marginBottom: '0.25rem' }}>
            {breadcrumb}
          </div>
        )}
        <h1 style={{ margin: 0, fontSize: '1.55rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>{actions}</div>}
    </div>
  );
}
