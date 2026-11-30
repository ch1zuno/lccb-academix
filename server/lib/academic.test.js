import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACADEMIC_CONFIG,
  PROGRAMS,
  SHS_CLUSTERS,
  sanitizeAcademicProfile,
  resolveAcademicSubjects,
  formatAcademicSummary,
} from '../../src/academicData.js';

test('Elementary Grades 1–6 resolve exact MATATAG subjects', () => {
  const g1 = resolveAcademicSubjects({ level_code: 'ELEM', year_level: 1 }).map((s) => s.name);
  assert.deepEqual(g1, [
    'Language',
    'Reading and Literacy',
    'Mathematics',
    'Makabansa',
    'Good Manners and Right Conduct (GMRC)',
  ]);

  const g4 = resolveAcademicSubjects({ level_code: 'ELEM', year_level: 4 }).map((s) => s.name);
  assert.equal(g4.length, 9);
  assert.ok(g4.includes('Edukasyong Pantahanan at Pangkabuhayan (EPP)'));
});

test('JHS Grades 7–9 use MATATAG and Grade 10 uses BEC2016', () => {
  const g7 = resolveAcademicSubjects({ level_code: 'JHS', year_level: 7 }).map((s) => s.name);
  assert.ok(g7.includes('Values Education'));
  assert.ok(!g7.includes('MAPEH'));

  const g10 = resolveAcademicSubjects({ level_code: 'JHS', year_level: 10 }).map((s) => s.name);
  assert.ok(g10.includes('MAPEH'));
  assert.ok(g10.includes('Edukasyon sa Pagpapakatao'));
  assert.equal(g10.length, 8);
});

test('SHS Grade 11 resolves 5 core subjects plus primary and extra cluster electives', () => {
  const stem = SHS_CLUSTERS.find((c) => c.name.includes('STEM'));
  const bus = SHS_CLUSTERS.find((c) => c.name === 'Business and Entrepreneurship');
  const subs = resolveAcademicSubjects({
    level_code: 'SHS',
    year_level: 11,
    track: 'ACADEMIC',
    primary_cluster_id: stem.id,
    extra_cluster_ids: [bus.id],
  });
  const core = subs.filter((s) => s.kind === 'core');
  const electives = subs.filter((s) => s.kind === 'elective');
  assert.equal(core.length, 5);
  assert.ok(electives.some((s) => s.name === 'Physics 1 and 2'));
  assert.ok(electives.some((s) => s.name === 'Basic Accounting'));
});

test('SHS TechPro cluster returns TODO placeholder and Grade 12 respects GRADE12_STRENGTHENED=false', () => {
  const ict = SHS_CLUSTERS.find((c) => c.track === 'TECHPRO');
  const g11 = resolveAcademicSubjects({
    level_code: 'SHS',
    year_level: 11,
    track: 'TECHPRO',
    primary_cluster_id: ict.id,
    extra_cluster_ids: [],
  });
  assert.ok(g11.some((s) => s.name.startsWith('TODO:')));

  assert.equal(ACADEMIC_CONFIG.GRADE12_STRENGTHENED, false);
  const g12 = resolveAcademicSubjects({
    level_code: 'SHS',
    year_level: 12,
    track: 'TECHPRO',
    primary_cluster_id: ict.id,
    extra_cluster_ids: [],
  });
  assert.equal(g12.length, 0);
});

test('College resolves shared CHED GE (Years 1–2) plus program-specific semester majors and BS Arch 5th year', () => {
  const bsit = PROGRAMS.find((p) => p.name === 'BS Information Technology');
  const bsitY1 = resolveAcademicSubjects({
    level_code: 'COLLEGE',
    department_code: 'SBIT',
    program_id: bsit.id,
    year_level: 1,
  });
  assert.ok(bsitY1.some((s) => s.name === 'Understanding the Self' && s.semester === 1));
  assert.ok(bsitY1.some((s) => s.name === 'Computer Programming 1' && s.semester === 1));
  assert.ok(bsitY1.some((s) => s.name === 'Discrete Mathematics' && s.semester === 2));

  const arch = PROGRAMS.find((p) => p.name === 'BS Architecture');
  assert.equal(arch.years, 5);
  const archY5 = resolveAcademicSubjects({
    level_code: 'COLLEGE',
    department_code: 'SARFAID',
    program_id: arch.id,
    year_level: 5,
  });
  assert.equal(archY5.length, 2);
});

test('sanitizeAcademicProfile clears stale dependent fields on level switch', () => {
  const switched = sanitizeAcademicProfile({
    level_code: 'ELEM',
    year_level: 5,
    track: 'ACADEMIC',
    primary_cluster_id: 2,
    extra_cluster_ids: [4],
    department_code: 'SBIT',
    program_id: 3,
  });
  assert.equal(switched.track, null);
  assert.equal(switched.primary_cluster_id, null);
  assert.deepEqual(switched.extra_cluster_ids, []);
  assert.equal(switched.department_code, null);
  assert.equal(switched.program_id, null);
  assert.equal(formatAcademicSummary(switched), 'Elementary · Grade 5');
});
