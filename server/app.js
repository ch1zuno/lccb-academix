import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';
import { query } from './db.js';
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

let migrationCheckRan = false;
/** One-shot non-blocking check so a stale hosted schema surfaces in server logs. */
export async function warnPendingMigrations() {
  if (migrationCheckRan) return;
  migrationCheckRan = true;
  try {
    const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();
    const { rows } = await query('SELECT filename FROM schema_migrations');
    const applied = new Set(rows.map((r) => r.filename));
    const pending = files.filter((f) => !applied.has(f));
    if (pending.length) {
      console.error(`[db] Pending migrations not applied: ${pending.join(', ')}. Run: npm run db:migrate`);
    }
  } catch (e) {
    console.error('[db] Could not verify schema_migrations:', e.message);
  }
}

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

app.use('/api/auth/login', loginLimiter);
app.use('/api/auth/google', loginLimiter);
app.use('/api', (_req, _res, next) => {
  if (!migrationCheckRan) warnPendingMigrations().catch(() => {});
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
