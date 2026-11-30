# Operations runbook

## Environment (Render Web Service — `https://academix.onrender.com`)

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | yes | Supabase **Session pooler** URI or local Postgres. Remote hosts use SSL automatically. |
| `JWT_SECRET` | yes in prod | 32+ char random value; rotating invalidates all active sessions |
| `RECORDS_ENCRYPTION_KEY` | yes in prod | Dedicated 32+ char AES-256-GCM key for student documents & referral notes (must differ from `JWT_SECRET`; back up securely; set `RECORDS_ENCRYPTION_KEY_PREV` during rotation) |
| `TOTP_ENCRYPTION_KEY` | yes in prod | Dedicated 32+ char AES-256-GCM key for 2FA secrets (must differ from `JWT_SECRET`; set `TOTP_ENCRYPTION_KEY_PREV` during rotation) |
| `JITSI_ROOM_SECRET` | yes in prod | 16+ char random secret for deterministic video room names |
| `FRONTEND_ORIGIN` | yes on Render | exact deployed origin (`https://academix.onrender.com`) for CORS & WebSocket `Origin` checks |
| `PG_POOL_MAX` | recommended | defaults to `10` on Render |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL` | yes in prod | Cloudflare R2 storage for encrypted documents, avatars, and task attachments. Keep private student documents in a non-public bucket. |
| `GOOGLE_CLIENT_ID`, `VITE_GOOGLE_CLIENT_ID`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | if Google login on | OAuth client ID is verified against `aud`/`azp` in production |
| `ALLOWED_EMAIL_DOMAINS` | optional | defaults to `lccbonline.edu.ph,lccbacolod.edu.ph` |
| `MIN_SESSION_POINTS_SECONDS` | optional | `300` (5 minutes) in production; `10` in `DEMO_MODE` |
| `DEMO_MODE` / `VITE_DEMO_MODE` | demo only | keep `0` in production; `1` enables demo credentials & role switcher |
| `DEVICE_API_KEY` | physical readers | 16+ char secret; rotate if a reader is lost |
| `RETENTION_DAYS` / `NOTIFICATION_DAYS` / `CHAT_DAYS` | optional | purge policy, defaults `365` |

Never commit `.env`. `npm run db:reset` is destructive and refuses non-local
hosts unless `ALLOW_REMOTE_DB_RESET=1`; do not use that flag on a live database.

## Deploy (Render Blueprint — `render.yaml`)

1. `render.yaml` runs `buildCommand: npm ci && npm run build`.
2. `preDeployCommand: npm run db:migrate` applies pending migrations (`001`–`024`) against `DATABASE_URL`.
3. `startCommand: node server/index.js` boots Express, `/realtime-ws`, lifecycle scheduler, and static SPA (`dist/`).
4. Verify `GET https://academix.onrender.com/api/health`: confirm `ok: true`, `database: "up"`, `pendingMigrations: 0`, and `migration: "024_polish_integrity_and_rls.sql"`.
5. For a demo deployment only: `npm run demo:stage`, then `npm run demo:check -- https://academix.onrender.com --warm`.

## Backups and restore

- Create a dump: `npm run db:backup` (uses `pg_dump --schema=public` with `PGSSLMODE=require` on remote). Files land in `backups/` (gitignored).
- Also back up Cloudflare R2 objects and escrow `RECORDS_ENCRYPTION_KEY` + `TOTP_ENCRYPTION_KEY` — a SQL dump alone cannot decrypt encrypted records without the key.
- Restore into a scratch database first: `psql "postgres://…/scratch" < backups/<file>.sql`.
- Verify row counts and `schema_migrations` before pointing the API at the restored database.

## Migrations

- Numbered, transactional files in `db/migrations/` (`001`–`024`).
- `db/schema.sql` mirrors every migration for fresh resets; keep both in sync.
- `npm run db:migrate` records filenames in `schema_migrations` and skips applied files. It never runs `db:reset`.

## Retention and subject requests

- `npm run db:purge` is a dry run. `-- --apply` deletes decided-application documents (plus their R2 objects), old **read** notifications, old finished-session chat messages, and expired check-in tokens (>7 days). Remote purge requires `ALLOW_HOSTED_PURGE=1` after a verified backup.
- `npm run db:export -- <school-id>` writes a read-only subject export (including decrypted referral notes).
- See [`PRIVACY.md`](PRIVACY.md) for the data map and incident checklist.

## CI and checks

GitHub Actions (`.github/workflows/ci.yml`) runs on push/PR:
1. Postgres 16 service + `npm run db:reset` + `npm run db:migrate` no-op check
2. `npm test`
3. `npm run build` + `npm run check:bundle` (`< 180 KB` gzip entry)
4. Boot API (`node server/index.js`), run `npm run test:e2e`, `test:realtime`, `test:video`, `test-demo-boot.mjs`, `test-encrypted-records.mjs`, `db:export -- TE-128`, `demo:stage`, and `demo:check`.

## Rollback

- Code: redeploy the previous Render deploy or revert the commit.
- Database: restore a verified backup into a new database, run `npm run db:migrate`, and switch `DATABASE_URL`.
- Tokens: rotate `JWT_SECRET` (safe because `RECORDS_ENCRYPTION_KEY` and `TOTP_ENCRYPTION_KEY` are separate) or call `/api/auth/logout-all`.
