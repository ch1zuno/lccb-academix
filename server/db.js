import 'dotenv/config';
import pg from 'pg';

const databaseUrl = String(process.env.DATABASE_URL || '').trim();
const missingUrl = !databaseUrl;

let isLocal = false;
if (!missingUrl) {
  try {
    isLocal = /^(localhost|127\.0\.0\.1|::1)$/.test(new URL(databaseUrl).hostname);
  } catch {
    isLocal = /(localhost|127\.0\.0\.1)/i.test(databaseUrl);
  }
}

/* Pool is null when DATABASE_URL is absent: the API still boots (so the
 * /api/health endpoint can explain the misconfiguration instead of dying at
 * import time with an opaque 500). Queries reject with a 503 instead. */
export const pool = missingUrl ? null : new pg.Pool({
  connectionString: databaseUrl,
  // Remote hosts (e.g. Supabase/Supavisor) require SSL; localhost stays unencrypted.
  ...(isLocal ? {} : { ssl: { rejectUnauthorized: false } }),
  // Long-running Render instances use 10 connections by default; serverless uses 3.
  max: Number(process.env.PG_POOL_MAX) || (process.env.VERCEL === '1' ? 3 : 10),
  idleTimeoutMillis: 15_000,
  connectionTimeoutMillis: 10_000,
  // Avoid passing startup `statement_timeout` (incompatible with Supavisor transaction pooler
  // and too short for cold-start migrations); enforce client-side query timeout instead.
  query_timeout: Number(process.env.PG_QUERY_TIMEOUT_MS) || 20_000,
  keepAlive: true,
  keepAliveInitialDelayMillis: 10_000,
});

if (pool) {
  // Prevent idle socket drops (routine on hosted PgBouncer/Supavisor) from crashing Node.
  pool.on('error', (err) => {
    console.error('[db] idle client error:', err?.message || err);
  });
}

const TRANSIENT_PG_CODES = new Set([
  '08000', '08001', '08003', '08004', '08006', // connection exceptions
  '53300', // too_many_connections
  '57P01', '57P02', '57P03', // admin_shutdown / crash_shutdown / cannot_connect_now
  'ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'EPIPE', 'ENOTFOUND', 'EAI_AGAIN',
]);

export function isTransientDbError(err) {
  if (!err) return false;
  if (err.status === 503) return true;
  if (err.code && TRANSIENT_PG_CODES.has(String(err.code))) return true;
  const msg = String(err.message || '');
  return /Connection terminated|timeout exceeded|Query read timeout|ECONNRESET|ETIMEDOUT|Client has encountered a connection error|remaining connection slots/i.test(msg);
}

const missingUrlError = () => Object.assign(
  new Error('DATABASE_URL missing — set it in the environment.'),
  { status: 503 },
);

export async function query(text, params = []) {
  if (!pool) throw missingUrlError();
  const start = Date.now();
  const res = await pool.query(text, params);
  const ms = Date.now() - start;
  if (process.env.SQL_DEBUG === '1') console.log('SQL', `${res.rowCount} rows`, `${ms}ms`, text.split('\n')[0].slice(0, 90));
  return res;
}

/** Run `fn` inside a single transaction; rolls back and rethrows on failure. */
export async function withTransaction(fn) {
  if (!pool) throw missingUrlError();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const out = await fn(client);
    await client.query('COMMIT');
    return out;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}
