export function LoadingSkeleton({ rows = 3, height = 80 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="skeleton" style={{ height, width: '100%' }} />
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="skeleton" style={{ height: 64, width: '50%' }} />
      <div className="stats-grid">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton" style={{ height: 108 }} />
        ))}
      </div>
      <div className="dashboard-grid">
        <div className="skeleton col-span-8" style={{ height: 260 }} />
        <div className="skeleton col-span-4" style={{ height: 260 }} />
      </div>
    </div>
  );
}

export default LoadingSkeleton;
