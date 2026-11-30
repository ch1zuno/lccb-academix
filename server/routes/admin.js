/**
 * Superadmin containment & governance routes:
 *  - GET  /admin/tutors
 *  - POST /admin/tutors/:id/suspend
 *  - POST /admin/tutors/:id/reinstate
 *  - POST /admin/users/:id/revoke-sessions
 */
import express from 'express';
import { query, withTransaction } from '../db.js';
import { requireAuth, requireRole, requireStepUp } from '../middleware/auth.js';
import { httpError } from '../middleware/errors.js';
import { audit, requestIp } from '../lib/audit.js';
import { ensureFreshLifecycle } from '../lib/sessionLifecycle.js';

const router = express.Router();
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function assertUuid(raw, label = 'id') {
  const id = String(raw ?? '').trim();
  if (!UUID_RE.test(id)) throw httpError(400, `Invalid ${label}`);
  return id;
}

/** GET /admin/tutors — superadmin tutor governance roster. */
router.get('/admin/tutors', requireAuth, requireRole('superadmin'), async (_req, res, next) => {
  try {
    await ensureFreshLifecycle();
    const { rows } = await query(
      `SELECT u.id, u.custom_id, u.name, u.email, u.program, u.is_verified, u.is_available,
              u.totp_enabled, u.suspended_at, u.suspended_reason, u.created_at,
              (SELECT count(*)::int FROM sessions s WHERE s.tutor_id = u.id AND s.status = 'completed') AS completed_sessions,
              (SELECT count(*)::int FROM sessions s WHERE s.tutor_id = u.id AND s.status IN ('upcoming', 'in-progress')) AS active_sessions
         FROM users u
        WHERE u.role = 'tutor'
        ORDER BY u.suspended_at NULLS LAST, u.is_verified DESC, u.name ASC`,
    );
    res.json({ tutors: rows });
  } catch (e) { next(e); }
});

/** POST /admin/tutors/:id/suspend { reason } — unverify, disable availability, and revoke all sessions. */
router.post('/admin/tutors/:id/suspend', requireAuth, requireRole('superadmin'), requireStepUp, async (req, res, next) => {
  try {
    const tutorId = assertUuid(req.params.id, 'tutor id');
    const reason = String(req.body?.reason ?? '').trim().slice(0, 300);
    if (reason.length < 5) {
      throw httpError(400, 'A suspension reason (at least 5 characters) is required');
    }

    const updated = await withTransaction(async (client) => {
      const { rows: [tutor] } = await client.query(
        `SELECT id, custom_id, name, role, is_verified, suspended_at
           FROM users WHERE id = $1 FOR UPDATE`,
        [tutorId],
      );
      if (!tutor || tutor.role !== 'tutor') throw httpError(404, 'Tutor not found');

      const { rows: [row] } = await client.query(
        `UPDATE users
            SET is_verified = false,
                is_available = false,
                suspended_at = CURRENT_TIMESTAMP,
                suspended_reason = $2,
                token_version = token_version + 1
          WHERE id = $1
          RETURNING id, custom_id, name, is_verified, is_available, suspended_at, suspended_reason, token_version`,
        [tutorId, reason],
      );

      await client.query(
        `INSERT INTO notifications (user_id, title, message, type, priority)
         VALUES ($1, 'Tutor accreditation suspended', $2, 'warning', 'high')`,
        [tutorId, `Your tutor accreditation has been suspended by the administrator. Reason: ${reason}`],
      );

      await audit({
        actorId: req.user.id,
        actorRole: req.user.role,
        action: 'admin.tutor_suspend',
        entity: 'user',
        entityId: tutorId,
        detail: { customId: tutor.custom_id, name: tutor.name, reason },
        ip: requestIp(req),
      }, client);

      return row;
    });

    res.json({ suspended: true, tutor: updated });
  } catch (e) { next(e); }
});

/** POST /admin/tutors/:id/reinstate — restore a suspended tutor's verified status. */
router.post('/admin/tutors/:id/reinstate', requireAuth, requireRole('superadmin'), requireStepUp, async (req, res, next) => {
  try {
    const tutorId = assertUuid(req.params.id, 'tutor id');

    const updated = await withTransaction(async (client) => {
      const { rows: [tutor] } = await client.query(
        `SELECT id, custom_id, name, role FROM users WHERE id = $1 FOR UPDATE`,
        [tutorId],
      );
      if (!tutor || tutor.role !== 'tutor') throw httpError(404, 'Tutor not found');

      const { rows: [row] } = await client.query(
        `UPDATE users
            SET is_verified = true,
                is_available = true,
                suspended_at = NULL,
                suspended_reason = NULL,
                certified_by_id = $2
          WHERE id = $1
          RETURNING id, custom_id, name, is_verified, is_available, suspended_at`,
        [tutorId, req.user.id],
      );

      await client.query(
        `INSERT INTO notifications (user_id, title, message, type, priority)
         VALUES ($1, 'Tutor accreditation reinstated', 'Your tutor accreditation has been restored by the administrator.', 'success', 'high')`,
        [tutorId],
      );

      await audit({
        actorId: req.user.id,
        actorRole: req.user.role,
        action: 'admin.tutor_reinstate',
        entity: 'user',
        entityId: tutorId,
        detail: { customId: tutor.custom_id, name: tutor.name },
        ip: requestIp(req),
      }, client);

      return row;
    });

    res.json({ reinstated: true, tutor: updated });
  } catch (e) { next(e); }
});

/** POST /admin/users/:id/revoke-sessions — emergency kill-switch bumping token_version for any user. */
router.post('/admin/users/:id/revoke-sessions', requireAuth, requireRole('superadmin'), requireStepUp, async (req, res, next) => {
  try {
    const userId = assertUuid(req.params.id, 'user id');
    if (userId === req.user.id) {
      throw httpError(400, 'Use /api/auth/logout-all to revoke your own sessions');
    }
    const reason = String(req.body?.reason ?? '').trim().slice(0, 240) || 'Administrative session revocation';

    const { rows: [row] } = await query(
      `UPDATE users
          SET token_version = token_version + 1
        WHERE id = $1
        RETURNING id, custom_id, name, role, token_version`,
      [userId],
    );
    if (!row) throw httpError(404, 'User not found');

    await audit({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'admin.revoke_sessions',
      entity: 'user',
      entityId: userId,
      detail: { targetRole: row.role, customId: row.custom_id, reason, tokenVersion: row.token_version },
      ip: requestIp(req),
    });

    res.json({ revoked: true, userId: row.id, tokenVersion: row.token_version });
  } catch (e) { next(e); }
});

/** GET /admin/pending-users — new accounts awaiting superadmin legitimacy verification. */
router.get('/admin/pending-users', requireAuth, requireRole('superadmin'), async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT u.id, u.custom_id, u.name, u.email, u.role, u.requested_role, u.birthdate,
              u.program, u.department, u.title, u.account_status, u.is_verified, u.created_at,
              app.id AS application_id,
              app.exam_score,
              app.status AS application_status,
              COALESCE(app.document_count, 0)::int AS document_count
         FROM users u
         LEFT JOIN LATERAL (
           SELECT a.id, a.exam_score, a.status,
                  (SELECT count(*)::int FROM application_documents d WHERE d.application_id = a.id) AS document_count
             FROM tutor_applications a
            WHERE a.user_id = u.id
            ORDER BY a.created_at DESC
            LIMIT 1
         ) app ON true
        WHERE u.account_status = 'pending_approval'
        ORDER BY u.created_at ASC`,
    );
    res.json({ users: rows });
  } catch (e) { next(e); }
});

/** POST /admin/users/:id/approve — approve a newly registered user account. */
router.post('/admin/users/:id/approve', requireAuth, requireRole('superadmin'), requireStepUp, async (req, res, next) => {
  try {
    const userId = assertUuid(req.params.id, 'user id');
    const updated = await withTransaction(async (client) => {
      const { rows: [target] } = await client.query(
        `SELECT id, custom_id, name, email, role, account_status
           FROM users WHERE id = $1 FOR UPDATE`,
        [userId],
      );
      if (!target) throw httpError(404, 'User not found');
      if (target.account_status !== 'pending_approval') {
        throw httpError(409, `User is not pending approval (status: ${target.account_status})`);
      }

      const { rows: [row] } = await client.query(
        `UPDATE users
            SET account_status = 'approved',
                is_verified = true,
                certified_by_id = $2,
                rejection_reason = NULL
          WHERE id = $1
          RETURNING id, custom_id, name, email, role, account_status, is_verified`,
        [userId, req.user.id],
      );

      // If a pending tutor also has a pending accreditation application, mark it approved and copy subjects.
      if (target.role === 'tutor') {
        const { rows: [app] } = await client.query(
          `SELECT id FROM tutor_applications WHERE user_id = $1 AND status = 'pending' ORDER BY created_at DESC LIMIT 1`,
          [userId],
        );
        if (app) {
          await client.query(`UPDATE tutor_applications SET status = 'approved' WHERE id = $1`, [app.id]);
          await client.query(
            `INSERT INTO user_subjects (user_id, subject_id)
             SELECT $1, subject_id FROM application_subjects WHERE application_id = $2
             ON CONFLICT DO NOTHING`,
            [userId, app.id],
          );
        }
      }

      await client.query(
        `INSERT INTO notifications (user_id, title, message, type, priority)
         VALUES ($1, 'Account approved', 'Your LCCB Academix account has been verified and approved by the administrator.', 'success', 'high')`,
        [userId],
      );

      await audit({
        actorId: req.user.id,
        actorRole: req.user.role,
        action: 'admin.user_approve',
        entity: 'user',
        entityId: userId,
        detail: { customId: target.custom_id, name: target.name, role: target.role },
        ip: requestIp(req),
      }, client);

      return row;
    });
    res.json({ approved: true, user: updated });
  } catch (e) { next(e); }
});

/** POST /admin/users/:id/reject { reason? } — reject a pending user account. */
router.post('/admin/users/:id/reject', requireAuth, requireRole('superadmin'), requireStepUp, async (req, res, next) => {
  try {
    const userId = assertUuid(req.params.id, 'user id');
    const reason = String(req.body?.reason ?? '').trim().slice(0, 300)
      || 'Registration could not be verified as an active LCCB account.';

    const updated = await withTransaction(async (client) => {
      const { rows: [target] } = await client.query(
        `SELECT id, custom_id, name, role, account_status FROM users WHERE id = $1 FOR UPDATE`,
        [userId],
      );
      if (!target) throw httpError(404, 'User not found');
      if (target.account_status !== 'pending_approval') {
        throw httpError(409, `User is not pending approval (status: ${target.account_status})`);
      }

      const { rows: [row] } = await client.query(
        `UPDATE users
            SET account_status = 'rejected',
                rejection_reason = $2
          WHERE id = $1
          RETURNING id, custom_id, name, role, account_status, rejection_reason`,
        [userId, reason],
      );

      await client.query(
        `INSERT INTO notifications (user_id, title, message, type, priority)
         VALUES ($1, 'Account not approved', $2, 'warning', 'high')`,
        [userId, `Your registration was not approved. Reason: ${reason}`],
      );

      await audit({
        actorId: req.user.id,
        actorRole: req.user.role,
        action: 'admin.user_reject',
        entity: 'user',
        entityId: userId,
        detail: { customId: target.custom_id, name: target.name, role: target.role, reason },
        ip: requestIp(req),
      }, client);

      return row;
    });
    res.json({ rejected: true, user: updated });
  } catch (e) { next(e); }
});

export default router;
