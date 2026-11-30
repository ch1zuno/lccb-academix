/**
 * Learner academic profile & curriculum resolution routes:
 *  - GET /academic/catalog  (education levels, departments, programs, shs clusters, active config)
 *  - GET /academic/profile  (current user's student_academic_profiles row + resolved subjects)
 *  - PUT /academic/profile  (save/update learner academic profile with strict combo validation)
 */
import express from 'express';
import { query, withTransaction } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { httpError } from '../middleware/errors.js';
import { audit, requestIp } from '../lib/audit.js';

const router = express.Router();

async function loadAcademicConfig() {
  const { rows } = await query(`SELECT key, value FROM academic_config`);
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return {
    ACTIVE_SY: map.ACTIVE_SY || '2026-2027',
    GRADE12_STRENGTHENED: map.GRADE12_STRENGTHENED === 'true',
  };
}

async function resolveSubjectsForProfile(profile, cfg) {
  if (!profile) return [];
  if (profile.level_code === 'SHS' && Number(profile.year_level) === 12 && !cfg.GRADE12_STRENGTHENED) {
    return [];
  }
  const clusterIds = profile.level_code === 'SHS'
    ? [profile.primary_cluster_id, ...(profile.extra_cluster_ids || [])].filter(Boolean)
    : [];

  const { rows } = await query(
    `SELECT ce.id, ce.level_code, ce.year_level, ce.semester, ce.program_id, ce.cluster_id,
            ce.kind, ce.sort, cs.id AS subject_id, cs.name,
            cv.code AS version_code, cv.label AS version_label,
            sc.name AS cluster_name
       FROM curriculum_entries ce
       JOIN curriculum_versions cv ON cv.id = ce.version_id
       JOIN curriculum_subjects cs ON cs.id = ce.subject_id
       LEFT JOIN shs_clusters sc ON sc.id = ce.cluster_id
      WHERE ce.level_code = $1
        AND ce.year_level = $2
        AND cv.effective_sy = $3
        AND (ce.program_id IS NULL OR ce.program_id = $4)
        AND (ce.cluster_id IS NULL OR ce.cluster_id = ANY($5::int[]))
      ORDER BY COALESCE(ce.semester, 0) ASC,
               CASE ce.kind WHEN 'core' THEN 0 ELSE 1 END ASC,
               ce.sort ASC,
               cs.name ASC`,
    [
      profile.level_code,
      profile.year_level,
      cfg.ACTIVE_SY,
      profile.program_id ?? null,
      clusterIds,
    ],
  );
  return rows;
}

/** GET /academic/catalog — reference tables for the onboarding wizard. */
router.get('/academic/catalog', requireAuth, async (_req, res, next) => {
  try {
    const [cfg, levels, departments, programs, clusters] = await Promise.all([
      loadAcademicConfig(),
      query(`SELECT code, name, sort FROM education_levels ORDER BY sort ASC`),
      query(`SELECT code, name FROM departments ORDER BY code ASC`),
      query(`SELECT id, department_code, name, years FROM programs ORDER BY department_code ASC, name ASC`),
      query(`SELECT id, track, name FROM shs_clusters ORDER BY track ASC, name ASC`),
    ]);
    res.json({
      config: cfg,
      education_levels: levels.rows,
      departments: departments.rows,
      programs: programs.rows,
      shs_clusters: clusters.rows,
    });
  } catch (e) { next(e); }
});

/** GET /academic/profile — current learner's saved academic profile + resolved subjects. */
router.get('/academic/profile', requireAuth, async (req, res, next) => {
  try {
    const cfg = await loadAcademicConfig();
    const { rows } = await query(
      `SELECT p.user_id, p.level_code, p.year_level, p.track,
              p.primary_cluster_id, p.extra_cluster_ids,
              p.department_code, p.program_id, p.updated_at,
              el.name AS level_name,
              d.name AS department_name,
              pr.name AS program_name,
              pr.years AS program_years,
              sc.name AS primary_cluster_name
         FROM student_academic_profiles p
         JOIN education_levels el ON el.code = p.level_code
         LEFT JOIN departments d ON d.code = p.department_code
         LEFT JOIN programs pr ON pr.id = p.program_id
         LEFT JOIN shs_clusters sc ON sc.id = p.primary_cluster_id
        WHERE p.user_id = $1`,
      [req.user.id],
    );
    const profile = rows[0] ?? null;
    const subjects = await resolveSubjectsForProfile(profile, cfg);
    res.json({ config: cfg, profile, subjects });
  } catch (e) { next(e); }
});

/** PUT /academic/profile — validate, clear stale fields on level change, and save. */
router.put('/academic/profile', requireAuth, requireRole('learner'), async (req, res, next) => {
  try {
    const body = req.body || {};
    const levelCode = String(body.level_code || '').trim().toUpperCase();
    const yearLevel = Number(body.year_level);

    if (!['ELEM', 'JHS', 'SHS', 'COLLEGE'].includes(levelCode)) {
      throw httpError(400, 'Select a valid education level (ELEM, JHS, SHS, or COLLEGE).');
    }
    if (!Number.isInteger(yearLevel)) {
      throw httpError(400, 'Select a valid grade or year level.');
    }

    // Clear all level-dependent fields by default; only populate fields valid for levelCode.
    let track = null;
    let primaryClusterId = null;
    let extraClusterIds = [];
    let departmentCode = null;
    let programId = null;
    let summaryLabel = '';

    if (levelCode === 'ELEM') {
      if (yearLevel < 1 || yearLevel > 6) throw httpError(400, 'Elementary grade must be between 1 and 6.');
      summaryLabel = `Grade ${yearLevel}`;
    } else if (levelCode === 'JHS') {
      if (yearLevel < 7 || yearLevel > 10) throw httpError(400, 'Junior High grade must be between 7 and 10.');
      summaryLabel = `Grade ${yearLevel}`;
    } else if (levelCode === 'SHS') {
      if (yearLevel !== 11 && yearLevel !== 12) throw httpError(400, 'Senior High grade must be 11 or 12.');
      track = String(body.track || '').trim().toUpperCase();
      if (track !== 'ACADEMIC' && track !== 'TECHPRO') {
        throw httpError(400, 'Select Academic or TechPro track.');
      }
      primaryClusterId = Number(body.primary_cluster_id);
      if (!Number.isInteger(primaryClusterId) || primaryClusterId <= 0) {
        throw httpError(400, 'Select a primary SHS cluster.');
      }
      const rawExtras = Array.isArray(body.extra_cluster_ids) ? body.extra_cluster_ids : [];
      extraClusterIds = [...new Set(
        rawExtras.map(Number).filter((id) => Number.isInteger(id) && id > 0 && id !== primaryClusterId),
      )];

      const { rows: primaryRows } = await query(
        `SELECT id, track, name FROM shs_clusters WHERE id = $1`,
        [primaryClusterId],
      );
      if (!primaryRows[0] || primaryRows[0].track !== track) {
        throw httpError(400, 'Primary cluster does not match the chosen SHS track.');
      }
      if (extraClusterIds.length > 0) {
        const { rows: extraRows } = await query(
          `SELECT id FROM shs_clusters WHERE id = ANY($1::int[])`,
          [extraClusterIds],
        );
        if (extraRows.length !== extraClusterIds.length) {
          throw httpError(400, 'One or more additional SHS clusters are invalid.');
        }
      }
      summaryLabel = `Grade ${yearLevel} · ${primaryRows[0].name}`;
    } else if (levelCode === 'COLLEGE') {
      departmentCode = String(body.department_code || '').trim().toUpperCase();
      programId = Number(body.program_id);
      if (!departmentCode || !Number.isInteger(programId) || programId <= 0) {
        throw httpError(400, 'Select a College school/department and program.');
      }
      const { rows: progRows } = await query(
        `SELECT id, department_code, name, years FROM programs WHERE id = $1`,
        [programId],
      );
      const prog = progRows[0];
      if (!prog || prog.department_code !== departmentCode) {
        throw httpError(400, 'Selected program does not belong to the chosen department.');
      }
      if (yearLevel < 1 || yearLevel > prog.years) {
        throw httpError(400, `Year level for ${prog.name} must be between 1 and ${prog.years}.`);
      }
      summaryLabel = `${prog.name} · Year ${yearLevel}`;
    }

    const saved = await withTransaction(async (client) => {
      const { rows } = await client.query(
        `INSERT INTO student_academic_profiles
           (user_id, level_code, year_level, track, primary_cluster_id, extra_cluster_ids, department_code, program_id)
         VALUES ($1, $2, $3, $4, $5, $6::int[], $7, $8)
         ON CONFLICT (user_id) DO UPDATE SET
           level_code = EXCLUDED.level_code,
           year_level = EXCLUDED.year_level,
           track = EXCLUDED.track,
           primary_cluster_id = EXCLUDED.primary_cluster_id,
           extra_cluster_ids = EXCLUDED.extra_cluster_ids,
           department_code = EXCLUDED.department_code,
           program_id = EXCLUDED.program_id,
           updated_at = CURRENT_TIMESTAMP
         RETURNING *`,
        [req.user.id, levelCode, yearLevel, track, primaryClusterId, extraClusterIds, departmentCode, programId],
      );

      // Keep users.program readable across legacy cards/headers.
      await client.query(
        `UPDATE users SET program = $1 WHERE id = $2`,
        [summaryLabel.slice(0, 80), req.user.id],
      );

      await audit({
        actorId: req.user.id,
        actorRole: req.user.role,
        action: 'academic_profile.saved',
        entity: 'student_academic_profile',
        entityId: req.user.id,
        detail: { levelCode, yearLevel, track, primaryClusterId, extraClusterIds, departmentCode, programId },
        ip: requestIp(req),
      }, client);

      return rows[0];
    });

    const cfg = await loadAcademicConfig();
    const subjects = await resolveSubjectsForProfile(saved, cfg);
    res.json({ config: cfg, profile: saved, subjects });
  } catch (e) { next(e); }
});

export default router;
