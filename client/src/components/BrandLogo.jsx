export default function BrandLogo({ size = 34, showTagline = false, darkBg = false }) {
  const codeColor = darkBg ? '#ffffff' : '#0f172a';
  const pathColor = darkBg ? '#6ee7b7' : '#2eb88a'; // Milky green accent

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem' }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        {/* Rounded Hexagon */}
        <path
          d="M28.5 3.6C30.66 2.35 33.34 2.35 35.5 3.6L54.9 14.8C57.06 16.05 58.4 18.36 58.4 20.86V43.14C58.4 45.64 57.06 47.95 54.9 49.2L35.5 60.4C33.34 61.65 30.66 61.65 28.5 60.4L9.1 49.2C6.94 47.95 5.6 45.64 5.6 43.14V20.86C5.6 18.36 6.94 16.05 9.1 14.8L28.5 3.6Z"
          fill="#18181B"
        />
        {/* Interlocking CodePath Chevrons */}
        <path
          d="M32 17L42 27L34 35"
          stroke="#FFFFFF"
          strokeWidth="4.6"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path
          d="M32 47L22 37L30 29"
          stroke="#FFFFFF"
          strokeWidth="4.6"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </svg>

      <div style={{ lineHeight: 1.1 }}>
        <span
          style={{
            fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
            fontSize: size >= 38 ? '1.25rem' : '1.08rem',
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: codeColor,
          }}
        >
          Code<span style={{ color: pathColor }}>Path</span>
        </span>
        {showTagline && (
          <span
            style={{
              display: 'block',
              fontSize: '0.68rem',
              color: darkBg ? 'rgba(255,255,255,0.72)' : 'var(--text-secondary)',
              marginTop: 2,
            }}
          >
            Learn smarter. Code better.
          </span>
        )}
      </div>
    </div>
  );
}
