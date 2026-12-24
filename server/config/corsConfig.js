const DEFAULT_ORIGINS = [
  'http://localhost:5173',
  'https://code-path-ecru.vercel.app',
];

function normalizeOrigin(url) {
  return String(url || '').trim().replace(/\/+$/, '');
}

export function getAllowedOrigins() {
  const envOrigins = [
    ...(process.env.CLIENT_URL || '').split(','),
    ...(process.env.CLIENT_URLS || '').split(','),
  ]
    .map(normalizeOrigin)
    .filter(Boolean);

  return Array.from(new Set([...DEFAULT_ORIGINS, ...envOrigins]));
}

export function createCorsOptions() {
  const allowed = getAllowedOrigins();

  return {
    origin(origin, callback) {
      // Allow requests without Origin header (e.g., curl, health checks, server-to-server)
      if (!origin) return callback(null, true);
      const normalized = normalizeOrigin(origin);
      if (allowed.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
  };
}
