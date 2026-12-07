/**
 * Fail fast when the API server starts without the settings it needs.
 * The CLI does not use this, so local commands keep working without them.
 */
export function validateApiEnv(
  env: Record<string, unknown>,
): Record<string, unknown> {
  const missing = ['MONGODB_URI', 'LEETCODE_USERNAME', 'SYNC_TOKEN'].filter(
    (key) => !String(env[key] ?? '').trim(),
  );
  if (missing.length) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`,
    );
  }
  if (String(env.SYNC_TOKEN).trim().length < 24) {
    throw new Error('SYNC_TOKEN must be at least 24 characters long');
  }
  return env;
}
