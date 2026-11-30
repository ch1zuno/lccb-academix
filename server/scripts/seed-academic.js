/**
 * Seeds DepEd MATATAG / BEC2016 / Strengthened SHS + LCCB College curriculum
 * and loads db/seed/college_curriculum.csv idempotently using plain pg.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool, withTransaction } from '../db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');

function parseSimpleCsv(raw) {
  const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) return [];
  const rows = [];
  for (let i = 1; i < lines.length; i += 1) {
    // Support optional quoted fields containing commas.
    const cols = [];
    let cur = '';
    let inQuotes = false;
    for (const ch of lines[i]) {
      if (ch === '"') { inQuotes = !inQuotes; continue; }
      if (ch === ',' && !inQuotes) { cols.push(cur.trim()); cur = ''; continue; }
      cur += ch;
    }
    cols.push(cur.trim());
    if (cols.length < 5) continue;
    const [program, yearStr, semStr, subject, kind] = cols;
    const year = Number(yearStr);
    const semester = semStr ? Number(semStr) : null;
    if (!program || !subject || !Number.isInteger(year)) continue;
    rows.push({
      program,
      year,
      semester: semester === 1 || semester === 2 ? semester : null,
      subject,
      kind: kind === 'elective' ? 'elective' : 'core',
    });
  }
  return rows;
}

export async function runAcademicSeed() {
  const sqlPath = path.join(ROOT, 'db/seed/academic_curriculum_seed.sql');
  const csvPath = path.join(ROOT, 'db/seed/college_curriculum.csv');
  const sql = fs.readFileSync(sqlPath, 'utf8');
  const csvRows = fs.existsSync(csvPath) ? parseSimpleCsv(fs.readFileSync(csvPath, 'utf8')) : [];

  await pool.query(sql);

  let insertedCsv = 0;
  await withTransaction(async (client) => {
    const ver = (await client.query(`SELECT id FROM curriculum_versions WHERE code = 'CHED_2026'`)).rows[0];
    if (!ver) throw new Error('CHED_2026 curriculum version missing');

    const { rows: progRows } = await client.query(`SELECT id, name FROM programs`);
    const progByName = new Map(progRows.map((p) => [p.name.toLowerCase(), p.id]));

    let sortCounter = 100;
    for (const row of csvRows) {
      const programId = progByName.get(row.program.toLowerCase());
      if (!programId) continue;

      const sub = (await client.query(
        `INSERT INTO curriculum_subjects (name) VALUES ($1)
         ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
         RETURNING id`,
        [row.subject],
      )).rows[0];

      const res = await client.query(
        `INSERT INTO curriculum_entries
           (version_id, level_code, year_level, semester, program_id, cluster_id, subject_id, kind, sort)
         VALUES ($1, 'COLLEGE', $2, $3, $4, NULL, $5, $6, $7)
         ON CONFLICT DO NOTHING`,
        [ver.id, row.year, row.semester, programId, sub.id, row.kind, sortCounter += 1],
      );
      if (res.rowCount > 0) insertedCsv += 1;
    }
  });

  return { csvRowsRead: csvRows.length, insertedCsv };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runAcademicSeed()
    .then((r) => {
      console.log(`Academic curriculum seeded (${r.csvRowsRead} CSV rows processed, ${r.insertedCsv} new college entries).`);
      return pool.end();
    })
    .catch((err) => {
      console.error('Academic seed failed:', err.message);
      process.exit(1);
    });
}
