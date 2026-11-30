/*
 * Retention purge. Dry-run by default; refuses to touch a remote database
 * unless ALLOW_HOSTED_PURGE=1 is explicitly set.
 *
 *   npm run db:purge                  # show what would be deleted
 *   npm run db:purge -- --apply       # delete local rows
 *   ALLOW_HOSTED_PURGE=1 npm run db:purge -- --apply
 *
 * Policy: uploaded supporting documents for decided applications are kept for
 * RETENTION_DAYS (default 365), then deleted (including R2 objects). Read
 * notifications older than NOTIFICATION_DAYS (default 365) and expired
 * check-in tokens older than 7 days are purged. Ledger rows, audit rows,
 * sessions, and referral/accreditation decisions are never deleted.
 */
import 'dotenv/config';
import pg from 'pg';
import { isR2Configured, deleteFromR2 } from '../lib/storage.js';

const apply = process.argv.includes('--apply');
const days = Math.max(30, Number(process.env.RETENTION_DAYS) || 365);
const notificationDays = Math.max(30, Number(process.env.NOTIFICATION_DAYS) || 365);
const chatDays = Math.max(30, Number(process.env.CHAT_DAYS) || 365);
const raw = process.env.DATABASE_URL;
if (!raw) {
  console.error('DATABASE_URL is not set.');
  process.exit(1);
}
const host = new URL(raw).hostname;
const local = ['localhost', '127.0.0.1', '::1'].includes(host);
if (!local && process.env.ALLOW_HOSTED_PURGE !== '1') {
  console.error(`Refusing to purge ${host}. Set ALLOW_HOSTED_PURGE=1 only after a verified backup.`);
  process.exit(1);
}

const client = new pg.Client({
  connectionString: raw,
  ...(local ? {} : { ssl: { rejectUnauthorized: false } }),
});
await client.connect();
try {
  const docs = await client.query(
    `SELECT d.id, d.file_name, d.size_bytes, d.r2_key
       FROM application_documents d JOIN tutor_applications a ON a.id = d.application_id
      WHERE a.status IN ('approved', 'rejected')
        AND COALESCE(a.updated_at, a.created_at) < now() - ($1 || ' days')::interval`,
    [days],
  );
  const notes = await client.query(
    `SELECT count(*)::int AS n FROM notifications
      WHERE is_read = true
        AND created_at < now() - ($1 || ' days')::interval`,
    [notificationDays],
  );
  const chats = await client.query(
    `SELECT count(*)::int AS n
       FROM session_messages m JOIN sessions s ON s.id = m.session_id
      WHERE s.status IN ('completed', 'cancelled', 'missed', 'auto-closed')
        AND m.created_at < now() - ($1 || ' days')::interval`,
    [chatDays],
  );
  const tokens = await client.query(
    `SELECT count(*)::int AS n FROM check_in_tokens
      WHERE expires_at < now() - interval '7 days'`,
  );
  const bytes = docs.rows.reduce((sum, row) => sum + Number(row.size_bytes || 0), 0);
  console.log(`Retention ${days} days; read notifications ${notificationDays} days; session chats ${chatDays} days.`);
  console.log(`Documents: ${docs.rows.length} rows, ${(bytes / 1024 / 1024).toFixed(2)} MB (${docs.rows.filter((r) => r.r2_key).length} in R2)`);
  console.log(`Read notifications: ${notes.rows[0].n} rows`);
  console.log(`Session chat messages: ${chats.rows[0].n} rows`);
  console.log(`Expired check-in tokens (>7d): ${tokens.rows[0].n} rows`);

  if (!apply) {
    console.log('Dry run only. Re-run with --apply to delete.');
    process.exitCode = 0;
  } else {
    await client.query('BEGIN');
    const deletedDocs = await client.query(
      `DELETE FROM application_documents d
        USING tutor_applications a
        WHERE d.application_id = a.id
          AND a.status IN ('approved', 'rejected')
          AND COALESCE(a.updated_at, a.created_at) < now() - ($1 || ' days')::interval
       RETURNING d.r2_key`,
      [days],
    );
    const deletedNotes = await client.query(
      `DELETE FROM notifications
        WHERE is_read = true
          AND created_at < now() - ($1 || ' days')::interval`,
      [notificationDays],
    );
    const deletedChats = await client.query(
      `DELETE FROM session_messages m
        USING sessions s
        WHERE m.session_id = s.id
          AND s.status IN ('completed', 'cancelled', 'missed', 'auto-closed')
          AND m.created_at < now() - ($1 || ' days')::interval`,
      [chatDays],
    );
    const deletedTokens = await client.query(
      `DELETE FROM check_in_tokens WHERE expires_at < now() - interval '7 days'`,
    );
    await client.query('COMMIT');

    let r2Deleted = 0;
    if (isR2Configured()) {
      for (const row of deletedDocs.rows) {
        if (!row.r2_key) continue;
        await deleteFromR2(row.r2_key).then(() => { r2Deleted += 1; }).catch((err) => {
          console.error(`[purge] failed to delete R2 key ${row.r2_key}:`, err.message);
        });
      }
    }
    console.log(
      `Deleted ${deletedDocs.rowCount} documents (${r2Deleted} R2 objects), ${deletedNotes.rowCount} read notifications, ${deletedChats.rowCount} session chats, and ${deletedTokens.rowCount} expired check-in tokens.`,
    );
  }
} catch (error) {
  await client.query('ROLLBACK').catch(() => {});
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
