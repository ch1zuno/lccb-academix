import crypto from 'node:crypto';
import express from 'express';
import rateLimit from 'express-rate-limit';
import { query, withTransaction } from '../db.js';
import { requireAuth, requireRole, requireStepUp } from '../middleware/auth.js';
import { httpError } from '../middleware/errors.js';
import { audit, requestIp } from '../lib/audit.js';
import { ensureFreshLifecycle } from '../lib/sessionLifecycle.js';
import {
  MAX_APPLICATION_FILES,
  uploadApplicationDocument,
  validateApplicationFile,
} from '../lib/application-files.js';
import { isR2Configured, uploadToR2, deleteFromR2, readR2Buffer, isR2NotFoundError } from '../lib/storage.js';
import {
  encryptText,
  decryptText,
  encryptFileBuffer,
  decryptFileBuffer,
} from '../lib/record-crypto.js';

const router = express.Router();
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const uploadLimiter = rateLimit({
  windowMs: 60_000,
  max: 30,
  message: { error: 'Slow down on file uploads' },
});

const SELECT_SQL = `
  SELECT
    r.id, r.referral_code, r.topic, r.urgency, r.status, r.notes,
    r.hours_required, r.hours_remaining, r.date,
    r.hours_required - COALESCE(r.hours_remaining, 0) AS hours_completed,
    c.name AS learner, c.custom_id AS learner_code, c.id AS learner_id,
    f.name AS faculty, f.id AS faculty_id,
    t.name AS assigned_tutor, t.id AS tutor_id,
    s.code AS subject_code, s.name AS subject, s.department,
    ls.mode AS session_mode,
    ls.ended_by AS session_ended_by,
    ls.actual_duration_seconds AS session_actual_duration_seconds,
    ls.needs_faculty_review AS session_needs_faculty_review
  FROM referrals r
  JOIN users c ON c.id = r.learner_id
  JOIN users f ON f.id = r.faculty_id
  LEFT JOIN users t ON t.id = r.assigned_tutor_id
  JOIN subjects s ON s.id = r.subject_id
  LEFT JOIN LATERAL (
    SELECT sess.mode, sess.ended_by, sess.actual_duration_seconds, sess.needs_faculty_review
      FROM sessions sess
     WHERE sess.status <> 'cancelled'
       AND (sess.referral_id = r.id OR (sess.learner_id = r.learner_id AND sess.subject_id = r.subject_id))
     ORDER BY (sess.referral_id = r.id) DESC NULLS LAST, sess.date DESC, sess.created_at DESC
     LIMIT 1
  ) ls ON true`;

/** Role-scoped visibility: learners see their own, faculty theirs, tutors theirs, superadmin all. */
function whereFor(user) {
  switch (user.role) {
    case 'superadmin': return { sql: '', params: [] };
    case 'faculty': return { sql: 'WHERE r.faculty_id = $1', params: [user.id] };
    case 'learner': return { sql: 'WHERE r.learner_id = $1', params: [user.id] };
    case 'tutor': return { sql: 'WHERE r.assigned_tutor_id = $1', params: [user.id] };
    default: throw httpError(403, 'Unknown role');
  }
}

const isValidUrgency = (u) => ['low', 'medium', 'high'].includes(u);
const reorder = (row) => ({
  ...row,
  notes: row.notes ? decryptText(row.notes) : null,
  hoursRequired: row.hours_required,
  hoursRemaining: row.hours_remaining,
  referralCode: row.referral_code,
});

/** DELETE /referrals/:id — superadmin only, and ONLY rejected referrals.
 * Sessions linked through referral_id lose the link but stay (ON DELETE SET NULL);
 * everything else about the ledger is untouched. */
router.delete('/referrals/:id', requireAuth, requireRole('superadmin'), requireStepUp, async (req, res, next) => {
  try {
    if (!UUID_RE.test(String(req.params.id))) throw httpError(404, 'Referral not found');
    const { rows } = await query(
      `DELETE FROM referrals WHERE id = $1 AND status = 'rejected' RETURNING id, referral_code`,
      [req.params.id],
    );
    if (!rows[0]) {
      const found = await query(`SELECT id FROM referrals WHERE id = $1`, [req.params.id]);
      if (!found.rows[0]) throw httpError(404, 'Referral not found');
      throw httpError(409, 'Only rejected referrals can be removed');
    }
    await audit({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'referral.delete',
      entity: 'referral',
      entityId: rows[0].id,
      detail: { code: rows[0].referral_code },
      ip: requestIp(req),
    });
    res.json({ removed: true, referral: rows[0] });
  } catch (e) { next(e); }
});

router.get('/referrals', requireAuth, async (req, res, next) => {
  try {
    await ensureFreshLifecycle();
    const { sql, params } = whereFor(req.user);
    const { rows } = await query(`${SELECT_SQL} ${sql} ORDER BY r.created_at DESC`, params);
    res.json({ referrals: rows.map(reorder) });
  } catch (e) { next(e); }
});

// GET /referrals/export.csv — faculty get their board, superadmin gets all.
router.get('/referrals/export.csv', requireAuth, requireRole('faculty', 'superadmin'), requireStepUp, async (req, res, next) => {
  try {
    await ensureFreshLifecycle({ force: true });
    const { sql, params } = whereFor(req.user);
    const { rows } = await query(`${SELECT_SQL} ${sql} ORDER BY r.created_at DESC`, params);
    const ymd = (value) => {
      if (!value) return '';
      const date = value instanceof Date ? value : new Date(value);
      if (Number.isNaN(date.getTime())) return '';
      const pad = (n) => String(n).padStart(2, '0');
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    };
    const cell = (value) => {
      let text = value == null ? '' : String(value);
      // Neutralize spreadsheet formula injection.
      if (/^[=+\-@]/.test(text)) text = `'${text}`;
      return `"${text.replace(/"/g, '""')}"`;
    };
    const formatMode = (m) => (m === 'face_to_face' ? 'Face to Face' : m === 'online' ? 'Online' : 'Not scheduled');
    const formatDuration = (sec) => {
      const s = Number(sec);
      if (!Number.isFinite(s) || s <= 0) return '';
      const mins = Math.floor(s / 60);
      const rem = s % 60;
      return mins > 0 ? `${mins}m ${rem}s` : `${rem}s`;
    };
    const header = ['Referral', 'Learner', 'Learner ID', 'Subject', 'Topic', 'Mode', 'Ended by', 'Actual duration', 'Faculty review', 'Urgency', 'Status',
      'Date', 'Hours required', 'Hours remaining', 'Assigned tutor', 'Faculty', 'Notes'];
    const lines = [header.map(cell).join(',')];
    for (const row of rows) {
      lines.push([
        row.referral_code, row.learner, row.learner_code, row.subject_code, row.topic,
        formatMode(row.session_mode), row.session_ended_by || '', formatDuration(row.session_actual_duration_seconds),
        row.session_needs_faculty_review ? 'Flagged' : '', row.urgency, row.status, ymd(row.date), row.hours_required,
        row.hours_remaining, row.assigned_tutor, row.faculty, row.notes ? decryptText(row.notes) : '',
      ].map(cell).join(','));
    }
    await audit({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'referral.export',
      entity: 'referral',
      detail: { rows: rows.length },
      ip: requestIp(req),
    });
    res.set({
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="academix-referrals-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'private, no-store',
    });
    res.send(`\uFEFF${lines.join('\r\n')}\r\n`);
  } catch (e) { next(e); }
});

// GET /referrals/next-code — unique code preview for the create form
router.get('/referrals/next-code', requireAuth, requireRole('faculty', 'superadmin'), async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT COALESCE(max(NULLIF(regexp_replace(referral_code, '[^0-9]', '', 'g'), '')::int), 0) + 1 AS n FROM referrals`,
    );
    res.json({ code: `REF-${String(rows[0].n).padStart(3, '0')}` });
  } catch (e) { next(e); }
});

// GET /referrals/search-students?q= — learners matching name or custom_id for the form
router.get('/referrals/search-students', requireAuth, requireRole('faculty', 'superadmin'), async (req, res, next) => {
  try {
    const q = `%${(req.query.q || '').trim()}%`;
    if (q === '%%') return res.json({ students: [] });
    const { rows } = await query(
      `SELECT id, custom_id, name, program FROM users
       WHERE role = 'learner' AND (name ILIKE $1 OR custom_id ILIKE $1) LIMIT 8`, [q]);
    res.json({ students: rows });
  } catch (e) { next(e); }
});

/** POST /referrals — faculty or superadmin; creates a flagged referral. */
router.post('/referrals', requireAuth, requireRole('faculty', 'superadmin'), async (req, res, next) => {
  try {
    const { learnerId, subjectId, topic, urgency = 'medium', notes = null, hoursRequired } = req.body ?? {};
    const hours = Number(hoursRequired);
    if (!learnerId || !subjectId || !topic || !Number.isFinite(hours) || hours <= 0 || hours > 100) {
      throw httpError(400, 'learnerId, subjectId, topic and hoursRequired (0.5–100) are required');
    }
    if (!UUID_RE.test(String(learnerId)) || !UUID_RE.test(String(subjectId))) {
      throw httpError(400, 'Invalid learnerId or subjectId');
    }
    if (!isValidUrgency(urgency)) throw httpError(400, 'urgency must be low, medium or high');
    const encryptedNotes = notes ? encryptText(String(notes).slice(0, 1000)) : null;
    const created = await withTransaction(async (client) => {
      await client.query('SELECT pg_advisory_xact_lock(7281901)');
      const { rows: seq } = await client.query(
        `SELECT COALESCE(max(NULLIF(regexp_replace(referral_code, '[^0-9]', '', 'g'), '')::int), 0) + 1 AS n FROM referrals`,
      );
      const { rows } = await client.query(
        `INSERT INTO referrals
           (referral_code, learner_id, faculty_id, subject_id, topic, urgency, notes, hours_required, hours_remaining, date)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$8,(CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Manila')::date)
         RETURNING id, referral_code, status`,
        [`REF-${String(seq[0].n).padStart(3, '0')}`,
          learnerId, req.user.id, subjectId, String(topic).slice(0, 200), urgency, encryptedNotes, hours],
      );
      return rows[0];
    });
    const full = await query(`${SELECT_SQL} WHERE r.id = $1`, [created.id]);
    await audit({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'referral.create',
      entity: 'referral',
      entityId: created.id,
      detail: { code: created.referral_code, learnerId, subjectId, urgency, hours },
      ip: requestIp(req),
    });
    res.status(201).json({ referral: reorder(full.rows[0]) });
  } catch (e) {
    if (e.code === '23503') e.status = 400, e.message = 'Unknown learner or subject';
    next(e);
  }
});

/** POST /referrals/:id/assign — faculty assigns a tutor; flagged → assigned + notify tutor */
router.post('/referrals/:id/assign', requireAuth, requireRole('faculty', 'superadmin'), async (req, res, next) => {
  try {
    if (!UUID_RE.test(String(req.params.id))) throw httpError(404, 'Referral not found');
    const { tutorId } = req.body ?? {};
    if (!tutorId || !UUID_RE.test(String(tutorId))) throw httpError(400, 'Valid tutorId required');
    const { rows: [tutor] } = await query(
      `SELECT id FROM users WHERE id = $1 AND role = 'tutor' AND is_verified = true`,
      [tutorId],
    );
    if (!tutor) throw httpError(400, 'Selected user is not a verified tutor');
    const { rows } = await query(
      `UPDATE referrals
         SET assigned_tutor_id = $1,
             status = CASE WHEN status = 'flagged' THEN 'assigned' ELSE status END,
             hours_remaining = COALESCE(hours_remaining, hours_required)
       WHERE id = $2 AND (faculty_id = $3 OR $4 = 'superadmin') AND status <> 'resolved'
       RETURNING id, status, referral_code`,
      [tutorId, req.params.id, req.user.id, req.user.role],
    );
    if (!rows[0]) throw httpError(404, 'Referral not found, not yours, or already resolved');
    await insertNotification(tutorId, 'referral', 'New peer tutoring referral assigned to you', rows[0].referral_code);
    await audit({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'referral.assign',
      entity: 'referral',
      entityId: rows[0].id,
      detail: { code: rows[0].referral_code, tutorId },
      ip: requestIp(req),
    });
    res.json({ referral: rows[0] });
  } catch (e) {
    if (e.code === '23503') e.status = 400, e.message = 'Unknown tutor';
    next(e);
  }
});

const TRANSITIONS = {
  flagged: ['assigned', 'rejected'],
  // rejected is terminal: only removal (superadmin DELETE) lifts it off the board
  rejected: [],
  assigned: ['in-progress', 'resolved'],
  'in-progress': ['in-progress', 'resolved'],
  resolved: [],
};

/** PATCH /referrals/:id/status — lifecycle transition with server-side authorization */
router.patch('/referrals/:id/status', requireAuth, async (req, res, next) => {
  try {
    if (!UUID_RE.test(String(req.params.id))) throw httpError(404, 'Referral not found');
    const status = req.body?.status;
    if (!status || !Object.keys(TRANSITIONS).includes(status)) {
      throw httpError(400, 'status must be flagged | assigned | in-progress | resolved');
    }
    const { rows } = await query(`SELECT * FROM referrals WHERE id = $1`, [req.params.id]);
    const cur = rows[0];
    if (!cur) throw httpError(404, 'Referral not found');
    const mayEdit =
      (req.user.role === 'faculty' && cur.faculty_id === req.user.id) ||
      (req.user.role === 'tutor' && cur.assigned_tutor_id === req.user.id) ||
      req.user.role === 'superadmin';
    if (!mayEdit) throw httpError(403, 'Not your referral');
    if (!TRANSITIONS[cur.status].includes(status)) {
      throw httpError(409, `Invalid transition ${cur.status} → ${status}`);
    }
    const applied = await query(
      `UPDATE referrals SET status = $1 WHERE id = $2 RETURNING id, status`,
      [status, req.params.id]);
    await audit({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'referral.status',
      entity: 'referral',
      entityId: req.params.id,
      detail: { from: cur.status, to: status },
      ip: requestIp(req),
    });
    res.json({ referral: applied.rows[0] });
  } catch (e) { next(e); }
});

// GET /referrals/:id — single row with same-scope authorization
router.get('/referrals/:id', requireAuth, async (req, res, next) => {
  try {
    if (!UUID_RE.test(String(req.params.id))) throw httpError(404, 'Referral not found');
    const { rows } = await query(`${SELECT_SQL} WHERE r.id = $1`, [req.params.id]);
    const r = rows[0];
    if (!r) throw httpError(404, 'Referral not found');
    const scoped =
      (req.user.role === 'superadmin') ||
      (req.user.role === 'faculty' && r.faculty_id === req.user.id) ||
      (req.user.role === 'learner' && r.learner_id === req.user.id) ||
      (req.user.role === 'tutor' && r.tutor_id === req.user.id);
    if (!scoped) throw httpError(403, 'Forbidden');
    res.json({ referral: reorder(r) });
  } catch (e) { next(e); }
});

// GET /referrals/:id/documents — metadata of supporting documents
router.get('/referrals/:id/documents', requireAuth, async (req, res, next) => {
  try {
    if (!UUID_RE.test(String(req.params.id))) throw httpError(404, 'Referral not found');
    const { rows: refRows } = await query(
      `SELECT id, faculty_id, learner_id, assigned_tutor_id FROM referrals WHERE id = $1`,
      [req.params.id],
    );
    const ref = refRows[0];
    if (!ref) throw httpError(404, 'Referral not found');
    const scoped =
      req.user.role === 'superadmin' ||
      req.user.id === ref.faculty_id ||
      req.user.id === ref.learner_id ||
      req.user.id === ref.assigned_tutor_id;
    if (!scoped) throw httpError(403, 'Forbidden');

    const { rows } = await query(
      `SELECT rd.id, rd.referral_id, rd.file_name, rd.mime_type, rd.size_bytes,
              rd.encrypted_size_bytes, rd.is_encrypted, rd.sha256_hash, rd.created_at,
              rd.uploader_id, u.name AS uploader_name
         FROM referral_documents rd
         JOIN users u ON u.id = rd.uploader_id
        WHERE rd.referral_id = $1
        ORDER BY rd.created_at ASC`,
      [ref.id],
    );
    res.json({ documents: rows });
  } catch (e) { next(e); }
});

// POST /referrals/:id/documents — attach one encrypted supporting document
router.post(
  '/referrals/:id/documents',
  requireAuth,
  uploadLimiter,
  uploadApplicationDocument,
  async (req, res, next) => {
    try {
      if (!UUID_RE.test(String(req.params.id))) throw httpError(404, 'Referral not found');
      const file = validateApplicationFile(req.file);

      let uploadedR2Key = null;
      const created = await withTransaction(async (client) => {
        const ref = (await client.query(
          `SELECT id, faculty_id, learner_id, referral_code FROM referrals WHERE id = $1 FOR UPDATE`,
          [req.params.id],
        )).rows[0];
        if (!ref) throw httpError(404, 'Referral not found');
        const mayUpload =
          req.user.role === 'superadmin' ||
          req.user.id === ref.faculty_id ||
          req.user.id === ref.learner_id;
        if (!mayUpload) throw httpError(403, 'Not authorized to attach documents to this referral');

        const count = (await client.query(
          `SELECT count(*)::int AS n FROM referral_documents WHERE referral_id = $1`,
          [ref.id],
        )).rows[0].n;
        if (count >= MAX_APPLICATION_FILES) {
          throw httpError(409, `Up to ${MAX_APPLICATION_FILES} files per referral`);
        }

        // Encrypt with AES-256-GCM
        const { encryptedPayload, sha256, encryptedSizeBytes } = encryptFileBuffer(file.data);

        let r2Key = null;
        let dataBuffer = null;
        if (isR2Configured()) {
          const ext = file.fileName.split('.').pop() || 'bin';
          r2Key = `referrals/${ref.id}/${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
          await uploadToR2({ key: r2Key, buffer: encryptedPayload, mimeType: 'application/octet-stream' });
          uploadedR2Key = r2Key;
        } else {
          dataBuffer = encryptedPayload;
        }

        const { rows } = await client.query(
          `INSERT INTO referral_documents
             (referral_id, uploader_id, file_name, mime_type, size_bytes, encrypted_size_bytes, is_encrypted, sha256_hash, data, r2_key)
           VALUES ($1, $2, $3, $4, $5, $6, true, $7, $8, $9)
           RETURNING id, referral_id, file_name, mime_type, size_bytes, is_encrypted, sha256_hash, created_at`,
          [ref.id, req.user.id, file.fileName, file.mimeType, file.sizeBytes, encryptedSizeBytes, sha256, dataBuffer, r2Key],
        );

        await audit({
          actorId: req.user.id,
          actorRole: req.user.role,
          action: 'referral.document_upload',
          entity: 'referral_document',
          entityId: rows[0].id,
          detail: { referralId: ref.id, referralCode: ref.referral_code, fileName: file.fileName, sizeBytes: file.sizeBytes, isEncrypted: true },
          ip: requestIp(req),
        }, client);

        return rows[0];
      }).catch(async (err) => {
        if (uploadedR2Key) await deleteFromR2(uploadedR2Key).catch(() => {});
        throw err;
      });

      res.status(201).json({ document: created });
    } catch (e) { next(e); }
  },
);

// GET /referrals/documents/:docId — stream/download decrypted document with privacy headers
router.get('/referrals/documents/:docId', requireAuth, async (req, res, next) => {
  try {
    if (!UUID_RE.test(String(req.params.docId))) throw httpError(404, 'Document not found');
    const { rows } = await query(
      `SELECT rd.id, rd.file_name, rd.mime_type, rd.size_bytes, rd.data, rd.r2_key,
              rd.is_encrypted, rd.sha256_hash, rd.referral_id,
              r.faculty_id, r.learner_id, r.assigned_tutor_id, r.referral_code
         FROM referral_documents rd
         JOIN referrals r ON r.id = rd.referral_id
        WHERE rd.id = $1`,
      [req.params.docId],
    );
    const doc = rows[0];
    if (!doc) throw httpError(404, 'Document not found');

    const scoped =
      req.user.role === 'superadmin' ||
      req.user.id === doc.faculty_id ||
      req.user.id === doc.learner_id ||
      req.user.id === doc.assigned_tutor_id;
    if (!scoped) throw httpError(403, 'Forbidden');

    let cipherBuffer;
    if (doc.r2_key && isR2Configured()) {
      try {
        cipherBuffer = await readR2Buffer(doc.r2_key);
      } catch (err) {
        if (!doc.data) {
          if (isR2NotFoundError(err) || err.status === 404) throw httpError(404, 'File content not available');
          throw err;
        }
        cipherBuffer = doc.data;
      }
    } else {
      cipherBuffer = doc.data;
    }

    if (!cipherBuffer) throw httpError(404, 'File content not available');

    let plainBuffer = cipherBuffer;
    if (doc.is_encrypted) {
      plainBuffer = decryptFileBuffer(cipherBuffer);
      if (doc.sha256_hash) {
        const check = crypto.createHash('sha256').update(plainBuffer).digest('hex');
        if (check !== doc.sha256_hash) {
          throw httpError(500, 'Document integrity check failed (SHA-256 mismatch)');
        }
      }
    }

    const disposition = req.query.download ? 'attachment' : 'inline';
    const safeName = String(doc.file_name)
      .replace(/["\\\r\n]/g, '')
      .replace(/[^\x20-\x7e]/g, '_');

    await audit({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: req.query.download ? 'referral.document_download' : 'referral.document_view',
      entity: 'referral_document',
      entityId: doc.id,
      detail: { referralId: doc.referral_id, referralCode: doc.referral_code, fileName: doc.file_name, sizeBytes: plainBuffer.length, isEncrypted: Boolean(doc.is_encrypted) },
      ip: requestIp(req),
    });

    res.set({
      'Content-Type': doc.mime_type || 'application/octet-stream',
      'Content-Length': String(plainBuffer.length),
      'Content-Disposition': `${disposition}; filename="${safeName || 'referral-document'}"`,
      'Content-Security-Policy': "default-src 'none'; sandbox",
      'Cache-Control': 'private, no-store, no-cache, must-revalidate',
      'Pragma': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    res.send(plainBuffer);
  } catch (e) { next(e); }
});

// DELETE /referrals/documents/:docId — remove a supporting document
router.delete('/referrals/documents/:docId', requireAuth, async (req, res, next) => {
  try {
    if (!UUID_RE.test(String(req.params.docId))) throw httpError(404, 'Document not found');
    const { rows } = await query(
      `SELECT rd.id, rd.r2_key, rd.uploader_id, rd.referral_id, r.faculty_id
         FROM referral_documents rd
         JOIN referrals r ON r.id = rd.referral_id
        WHERE rd.id = $1`,
      [req.params.docId],
    );
    const doc = rows[0];
    if (!doc) throw httpError(404, 'Document not found');

    const canDelete =
      req.user.role === 'superadmin' ||
      req.user.id === doc.uploader_id ||
      req.user.id === doc.faculty_id;
    if (!canDelete) throw httpError(403, 'Not authorized to delete this document');

    if (doc.r2_key && isR2Configured()) {
      await deleteFromR2(doc.r2_key).catch(() => {});
    }

    await query(`DELETE FROM referral_documents WHERE id = $1`, [doc.id]);

    await audit({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'referral.document_delete',
      entity: 'referral_document',
      entityId: doc.id,
      detail: { referralId: doc.referral_id },
      ip: requestIp(req),
    });

    res.json({ removed: true, id: doc.id });
  } catch (e) { next(e); }
});

export default router;

// helpers ------------------------------------------------------------
function insertNotification(userId, kind, message, code) {
  const title = kind === 'referral' ? 'New referral assigned' : 'Update';
  return query(
    `INSERT INTO notifications (user_id, title, message, type) VALUES ($1, $2, $3, 'info')`,
    [userId, title, `${message} ${code || ''}`.trim()],
  ).catch(e => console.error('notify', e.message));
}
