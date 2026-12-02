import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';
import { query } from './db.js';
import { isR2Configured } from './lib/storage.js';
import { runAcademicSeed } from './scripts/seed-academic.js';
// Pre-load error middleware so unhandled API errors stay JSON.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { notFound, errorHandler } from './middleware/errors.js';
// Route registration happens in server/routes/index.js
import routes from './routes/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.resolve(__dirname, '../dist');
const migrationsDir = path.resolve(__dirname, '../db/migrations');

let migrationsComplete = false;
let migrationInFlight = null;
/** Single-flight startup runner: applies pending SQL migrations & seeds academic catalog if empty.
 *  If a cold-start attempt fails (e.g., sleeping Supabase DB), clears the in-flight lock so the next request retries. */
export async function runPendingMigrations() {
  if (migrationsComplete) return;
  if (migrationInFlight) return migrationInFlight;
  migrationInFlight = (async () => {
    try {
      await query(`CREATE TABLE IF NOT EXISTS schema_migrations (
        filename text PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`);
      const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();
      const { rows } = await query('SELECT filename FROM schema_migrations');
      const applied = new Set(rows.map((r) => r.filename));
      const pending = files.filter((f) => !applied.has(f));
      let hadFailure = false;
      for (const file of pending) {
        try {
          const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
          const beginIdx = sql.search(/^\s*BEGIN\s*;/im);
          if (beginIdx > 0 && /ALTER\s+TYPE\b[\s\S]*?\bADD\s+VALUE\b/i.test(sql.slice(0, beginIdx))) {
            const preamble = sql.slice(0, beginIdx);
            const body = sql.slice(beginIdx);
            for (const stmt of preamble.split(';')) {
              const clean = stmt.replace(/--[^\r\n]*/g, '').trim();
              if (clean) await query(clean);
            }
            await query(body);
          } else {
            await query(sql);
          }
          await query('INSERT INTO schema_migrations (filename) VALUES ($1) ON CONFLICT DO NOTHING', [file]);
          console.log(`[db] Applied migration: ${file}`);
        } catch (err) {
          hadFailure = true;
          console.error(`[db] Migration ${file} failed:`, err.message);
        }
      }
      // Seed academic curriculum catalog automatically on first boot after migration 026
      const lvlCheck = await query(`SELECT to_regclass('public.education_levels') AS tbl`);
      if (lvlCheck.rows[0]?.tbl) {
        const cnt = await query('SELECT COUNT(*)::int AS c FROM education_levels');
        if ((cnt.rows[0]?.c || 0) === 0) {
          const res = await runAcademicSeed();
          console.log(`[db] Seeded academic curriculum (${res.insertedCsv} college entries).`);
        }
      }
      if (!hadFailure) migrationsComplete = true;
    } catch (e) {
      console.error('[db] Auto-migration error:', e.message);
    } finally {
      migrationInFlight = null;
    }
  })();
  return migrationInFlight;
}

export const warnPendingMigrations = runPendingMigrations;

/* The assembled Express app — shared by `node server/index.js` (long-running
 * local/dev server) and the Vercel serverless entry (`api/index.js`). The pg
 * Pool is created lazily on first query, so importing this module never
 * touches the database. */
export const app = express();

// Vercel / Cloud reverse proxy TLS termination
app.set('trust proxy', 1);

// Configure Helmet with CSP allowing Jitsi Meet external API script and iframe embeds
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'",
          "'unsafe-eval'",
          'blob:',
          'https://accounts.google.com',
          'https://meet.jit.si',
          'https://*.jit.si',
          'https://*.jitsi.net',
          'https://8x8.vc',
          'https://*.8x8.vc',
        ],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', 'https://accounts.google.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
        connectSrc: [
          "'self'",
          'https://accounts.google.com',
          'https://oauth2.googleapis.com',
          'https://www.googleapis.com',
          'https://*.supabase.co',
          'wss://*.supabase.co',
          'https://meet.jit.si',
          'wss://meet.jit.si',
          'https://*.jit.si',
          'wss://*.jit.si',
          'https://*.jitsi.net',
          'wss://*.jitsi.net',
          'https://8x8.vc',
          'https://*.8x8.vc',
          'wss://*.8x8.vc',
          'ws:',
          'wss:',
        ],
        frameSrc: [
          "'self'",
          'https://accounts.google.com',
          'https://meet.jit.si',
          'https://*.jit.si',
          'https://*.jitsi.net',
          'https://8x8.vc',
          'https://*.8x8.vc',
        ],
        mediaSrc: ["'self'", 'blob:', 'data:', 'https://meet.jit.si', 'https://*.jit.si'],
        workerSrc: ["'self'", 'blob:'],
        childSrc: ["'self'", 'blob:', 'https://meet.jit.si', 'https://*.jit.si'],
      },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  })
);
app.use(cors({ origin: config.frontendOrigins, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('tiny'));

const loginLimiter = rateLimit({
  windowMs: 60_000,
  max: 20,
  // Only FAILED attempts count: the demo workspace switcher performs a real
  // login per role change, and rehearsals must never trip a 429 on stage.
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  message: { error: 'Too many failed attempts. Try again in a minute.' },
});

/* Lightweight keep-alive probe for Render / uptime monitors: zero DB queries. */
app.get(['/ping', '/api/ping'], (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.status(200).json({ ok: true, status: 'alive', uptime: Math.floor(process.uptime()) });
});

app.use('/api/auth/login', loginLimiter);
app.use('/api/auth/google', loginLimiter);
app.use('/api', (_req, _res, next) => {
  if (!migrationsComplete) runPendingMigrations().catch(() => {});
  next();
});
app.use('/api', routes);

/* Real health: proves the API *and* its database are reachable. Returns 503
 * (with the reason) when the pool is down or DATABASE_URL is unset. */
app.get('/api/health', async (_req, res) => {
  const started = Date.now();
  res.set('Cache-Control', 'no-store');
  try {
    await query('SELECT 1');
    // Surface the applied migration so a stale hosted schema is visible from
    // the one endpoint the demo runbook asks a presenter to check.
    const { rows: migRows } = await query(
      'SELECT filename FROM schema_migrations ORDER BY filename DESC',
    ).catch(() => ({ rows: [] }));
    const appliedSet = new Set(migRows.map((r) => r.filename));
    const diskFiles = fs.existsSync(migrationsDir)
      ? fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort()
      : [];
    const pendingMigrations = diskFiles.filter((f) => !appliedSet.has(f)).length;
    const migration = migRows[0]?.filename ?? null;
    res.json({
      ok: true,
      database: 'up',
      demoMode: config.demoMode,
      r2Configured: isR2Configured(),
      supabaseAuthConfigured: Boolean(config.supabaseUrl && config.supabaseAnonKey),
      migration,
      pendingMigrations,
      latencyMs: Date.now() - started,
    });
  } catch (e) {
    res.status(503).json({
      ok: false,
      database: 'down',
      error: e.status === 503 ? e.message : 'database unreachable',
      latencyMs: Date.now() - started,
    });
  }
});

// Serve Vite production build when running as a standalone server (e.g. on Render)
app.use(express.static(distPath));
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (req.path.startsWith('/api') || req.path.startsWith('/realtime-ws')) return next();
  res.sendFile('index.html', { root: distPath }, (err) => {
    if (err) next();
  });
});

app.use(notFound);
app.use(errorHandler);
