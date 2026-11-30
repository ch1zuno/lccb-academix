import { query } from '../db.js';

/**
 * Best-effort append-only audit trail. When a transaction client is passed,
 * wraps the insert in a SAVEPOINT so an audit failure never aborts the
 * surrounding business transaction (PostgreSQL 25P02).
 */
export async function audit(entry, client = null) {
  const {
    actorId = null,
    actorRole = null,
    action,
    entity,
    entityId = null,
    detail = null,
    ip = null,
  } = entry;
  const sql = `INSERT INTO audit_log (actor_id, actor_role, action, entity, entity_id, detail, ip)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)`;
  const params = [actorId, actorRole, action, entity, entityId, detail == null ? null : JSON.stringify(detail), ip];

  if (!client) {
    return query(sql, params).catch((e) => console.error('audit:', e.message));
  }
  try {
    await client.query('SAVEPOINT sp_audit');
    await client.query(sql, params);
    await client.query('RELEASE SAVEPOINT sp_audit');
  } catch (e) {
    await client.query('ROLLBACK TO SAVEPOINT sp_audit').catch(() => {});
    console.error('audit:', e.message);
  }
}

/** Uses Express's proxy-aware req.ip (trust proxy = 1) to avoid spoofed X-Forwarded-For chains. */
export function requestIp(req) {
  return String(req?.ip || req?.socket?.remoteAddress || '')
    .trim()
    .slice(0, 80) || null;
}
