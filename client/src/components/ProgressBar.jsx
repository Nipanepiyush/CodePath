export function ProgressBar({
  value = 0,
  label,
  sublabel,
  size = 'md',
  tone = 'blue',
  showMilestones = true,
  showPercentage = true,
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const resolvedTone = clamped === 100 ? 'green' : tone;

  return (
    <div className="cp-progress-wrap">
      {(label || showPercentage || sublabel) && (
        <div className="cp-progress-header">
          <span className="cp-progress-label">{label}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {sublabel && (
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{sublabel}</span>
            )}
            {showPercentage && <span className="cp-progress-value">{clamped}%</span>}
          </div>
        </div>
      )}
      <div
        className={`cp-progress-track ${size}`}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Progress'}
      >
        <div
          className={`cp-progress-fill ${resolvedTone}`}
          style={{ width: `${clamped}%` }}
        />
        {showMilestones && (
          <div className="cp-progress-milestones" aria-hidden="true">
            <span className="cp-progress-tick" />
            <span className="cp-progress-tick" />
            <span className="cp-progress-tick" />
          </div>
        )}
      </div>
    </div>
  );
}

export function CircularProgress({ value = 0, size = 64, strokeWidth = 6 }) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'inline-grid', placeItems: 'center' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={clamped === 100 ? 'var(--success)' : 'var(--primary)'}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.35s ease' }}
        />
      </svg>
      <span
        style={{
          position: 'absolute',
          fontSize: size >= 60 ? '0.82rem' : '0.7rem',
          fontWeight: 700,
          color: 'var(--text-primary)',
        }}
      >
        {clamped}%
      </span>
    </div>
  );
}

export default ProgressBar;
