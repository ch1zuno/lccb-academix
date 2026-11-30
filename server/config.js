import 'dotenv/config';
import crypto from 'node:crypto';

const isProd = process.env.NODE_ENV === 'production';

/* Central server configuration. Demo mode is on in development and must be
 * explicitly enabled in production (`DEMO_MODE=1`); a production build that
 * forgets the flag hides the role switcher and refuses the shared demo
 * password instead of exposing four seeded accounts to the internet. */
const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const DEFAULT_JWT_SECRETS = new Set([
  'dev-secret-change-me',
  'change-me-dev',
  'dev-jitsi-room-secret-change-me',
  'academix-dev-default-records-key-32chars!!',
]);
const DEFAULT_DEVICE_KEYS = new Set(['dev-device-key']);
const DEFAULT_CENTRIFUGO_SECRETS = new Set([
  'change-me-to-a-very-long-secret-key-at-least-32-chars',
  'change-me-proxy-secret-key-at-least-32-chars',
]);

export function validateProductionSecrets(cfg) {
  if (!cfg.isProd) return;
  if (!cfg.jwtSecret || DEFAULT_JWT_SECRETS.has(cfg.jwtSecret) || cfg.jwtSecret.length < 16) {
    throw new Error('FATAL: Production JWT_SECRET must be set to a strong non-default secret (16+ chars).');
  }
  if (cfg.deviceApiKey && (DEFAULT_DEVICE_KEYS.has(cfg.deviceApiKey) || cfg.deviceApiKey.length < 16)) {
    throw new Error('FATAL: Production DEVICE_API_KEY must be a non-default secret (16+ chars).');
  }
  if (!cfg.jitsiRoomSecret || DEFAULT_JWT_SECRETS.has(cfg.jitsiRoomSecret) || cfg.jitsiRoomSecret.length < 16) {
    throw new Error('FATAL: Production JITSI_ROOM_SECRET must be a non-default secret (16+ chars).');
  }
  if (!cfg.recordsEncryptionKey || DEFAULT_JWT_SECRETS.has(cfg.recordsEncryptionKey) || cfg.recordsEncryptionKey.length < 32) {
    throw new Error('FATAL: Production RECORDS_ENCRYPTION_KEY must be set to a dedicated secret (32+ chars, distinct from JWT_SECRET).');
  }
  if (cfg.recordsEncryptionKey === cfg.jwtSecret) {
    throw new Error('FATAL: Production RECORDS_ENCRYPTION_KEY must be distinct from JWT_SECRET so token rotation cannot break stored records.');
  }
  if (!cfg.totpEncryptionKey || DEFAULT_JWT_SECRETS.has(cfg.totpEncryptionKey) || cfg.totpEncryptionKey.length < 32) {
    throw new Error('FATAL: Production TOTP_ENCRYPTION_KEY must be set to a dedicated secret (32+ chars, distinct from JWT_SECRET).');
  }
  if (cfg.totpEncryptionKey === cfg.jwtSecret) {
    throw new Error('FATAL: Production TOTP_ENCRYPTION_KEY must be distinct from JWT_SECRET.');
  }
  if (cfg.centrifugoSecret && (DEFAULT_CENTRIFUGO_SECRETS.has(cfg.centrifugoSecret) || cfg.centrifugoSecret.length < 32)) {
    throw new Error('FATAL: Production CENTRIFUGO_SECRET must be a non-default secret (32+ chars).');
  }
  if (cfg.centrifugoProxySecret && (DEFAULT_CENTRIFUGO_SECRETS.has(cfg.centrifugoProxySecret) || cfg.centrifugoProxySecret.length < 32)) {
    throw new Error('FATAL: Production CENTRIFUGO_PROXY_SECRET must be a non-default secret (32+ chars).');
  }
}

function deriveFallbackKey(secret, purpose) {
  if (!secret) return '';
  return crypto.createHmac('sha256', secret).update(purpose).digest('hex');
}

const rawJwtSecret = process.env.JWT_SECRET || (isProd ? '' : 'dev-secret-change-me');

export const config = {
  port: Number(process.env.PORT) || 4000,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: rawJwtSecret,
  recordsEncryptionKey: process.env.RECORDS_ENCRYPTION_KEY
    || process.env.ENCRYPTION_KEY
    || (isProd ? deriveFallbackKey(rawJwtSecret, 'academix-records-encryption-v1') : 'academix-dev-default-records-key-32chars!!'),
  totpEncryptionKey: process.env.TOTP_ENCRYPTION_KEY
    || (isProd ? deriveFallbackKey(rawJwtSecret, 'academix-totp-encryption-v1') : 'dev-secret-change-me-totp-key-32chars!!'),
  deviceApiKey: process.env.DEVICE_API_KEY && (!isProd || !DEFAULT_DEVICE_KEYS.has(process.env.DEVICE_API_KEY))
    ? process.env.DEVICE_API_KEY
    : (isProd ? '' : 'dev-device-key'),
  frontendOrigins: allowedOrigins,
  demoMode: process.env.DEMO_MODE === '1' || (process.env.DEMO_MODE !== '0' && !isProd),
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  centrifugoSecret: process.env.CENTRIFUGO_SECRET && (!isProd || !DEFAULT_CENTRIFUGO_SECRETS.has(process.env.CENTRIFUGO_SECRET))
    ? process.env.CENTRIFUGO_SECRET
    : '',
  centrifugoProxySecret: process.env.CENTRIFUGO_PROXY_SECRET && (!isProd || !DEFAULT_CENTRIFUGO_SECRETS.has(process.env.CENTRIFUGO_PROXY_SECRET))
    ? process.env.CENTRIFUGO_PROXY_SECRET
    : '',
  centrifugoApiUrl: process.env.CENTRIFUGO_API_URL || '',
  centrifugoApiKey: process.env.CENTRIFUGO_API_KEY || '',
  jitsiRoomSecret: process.env.JITSI_ROOM_SECRET
    || (isProd ? deriveFallbackKey(rawJwtSecret, 'academix-jitsi-room-v1') : 'dev-jitsi-room-secret-change-me'),
  jitsiDomain: process.env.VITE_JITSI_DOMAIN || process.env.JITSI_DOMAIN || 'meet.jit.si',
  googleClientId: (process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '').trim(),
  supabaseUrl: (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, ''),
  supabaseAnonKey: (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim(),
  allowedEmailDomains: (process.env.ALLOWED_EMAIL_DOMAINS || 'lccbonline.edu.ph,lccbacolod.edu.ph')
    .split(',')
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean),
  // Anti-abuse minimum session duration before points/referral hours post:
  // 300s (5m) in production; 10s in DEMO_MODE so live demos pass naturally while E2E still catches instant farming.
  minSessionPointsSeconds: process.env.MIN_SESSION_POINTS_SECONDS != null
    ? Math.max(0, Number(process.env.MIN_SESSION_POINTS_SECONDS) || 0)
    : ((process.env.DEMO_MODE === '1' || (process.env.DEMO_MODE !== '0' && !isProd)) ? 10 : 300),
  nowRequestTtlMinutes: Math.max(1, Number(process.env.NOW_REQUEST_TTL_MINUTES) || 5),
  lifecycleSweepIntervalMs: Math.max(10_000, Number(process.env.LIFECYCLE_SWEEP_INTERVAL_MS) || 60_000),
  isProd,
};

validateProductionSecrets(config);
