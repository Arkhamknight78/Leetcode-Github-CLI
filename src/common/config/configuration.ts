const list = (value?: string): string[] =>
  (value ?? '')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);

export default () => ({
  port: Number(process.env.PORT ?? 3000),
  leetcode: {
    // Optional: only needed for signed-in CLI commands (login, stats, list).
    session: process.env.LEETCODE_SESSION?.trim() || undefined,
    // Public profile that the API syncs and serves.
    username: process.env.LEETCODE_USERNAME?.trim() || undefined,
  },
  mongodb: {
    uri: process.env.MONGODB_URI?.trim() || undefined,
  },
  sync: {
    // Shared secret for POST /api/v1/sync.
    token: process.env.SYNC_TOKEN?.trim() || undefined,
    // Where `leetcode-sync sync --remote` sends its request.
    apiUrl: process.env.LEETCODE_SYNC_API_URL?.trim() || undefined,
  },
  cors: {
    allowedOrigins: list(process.env.ALLOWED_ORIGINS),
  },
});
