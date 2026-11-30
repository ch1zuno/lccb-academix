-- Learner academic profile & DepEd/CHED curriculum catalog (LCCB Academix)
-- Plain PostgreSQL only. Uses curriculum_subjects to avoid colliding with the
-- existing UUID subjects table referenced by referrals, sessions, and accreditation.

CREATE TABLE IF NOT EXISTS academic_config (
  key text PRIMARY KEY,
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO academic_config (key, value) VALUES
  ('ACTIVE_SY', '2026-2027'),
  ('GRADE12_STRENGTHENED', 'false')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS education_levels (
  code text PRIMARY KEY CHECK (code IN ('ELEM', 'JHS', 'SHS', 'COLLEGE')),
  name text NOT NULL,
  sort int NOT NULL
);

CREATE TABLE IF NOT EXISTS departments (
  code text PRIMARY KEY,
  name text NOT NULL
);

CREATE TABLE IF NOT EXISTS programs (
  id serial PRIMARY KEY,
  department_code text NOT NULL REFERENCES departments(code) ON DELETE RESTRICT,
  name text NOT NULL,
  years int NOT NULL CHECK (years BETWEEN 1 AND 6),
  UNIQUE (department_code, name)
);

CREATE TABLE IF NOT EXISTS shs_clusters (
  id serial PRIMARY KEY,
  track text NOT NULL CHECK (track IN ('ACADEMIC', 'TECHPRO')),
  name text NOT NULL,
  UNIQUE (track, name)
);

CREATE TABLE IF NOT EXISTS curriculum_subjects (
  id serial PRIMARY KEY,
  name text UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS curriculum_versions (
  id serial PRIMARY KEY,
  code text UNIQUE NOT NULL,
  label text NOT NULL,
  effective_sy text NOT NULL
);

CREATE TABLE IF NOT EXISTS curriculum_entries (
  id serial PRIMARY KEY,
  version_id int NOT NULL REFERENCES curriculum_versions(id) ON DELETE CASCADE,
  level_code text NOT NULL REFERENCES education_levels(code) ON DELETE RESTRICT,
  year_level int NOT NULL CHECK (year_level BETWEEN 1 AND 12),
  semester int NULL CHECK (semester IS NULL OR semester IN (1, 2)),
  program_id int NULL REFERENCES programs(id) ON DELETE CASCADE,
  cluster_id int NULL REFERENCES shs_clusters(id) ON DELETE CASCADE,
  subject_id int NOT NULL REFERENCES curriculum_subjects(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('core', 'elective')),
  sort int NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_curriculum_entries_lookup
  ON curriculum_entries (level_code, year_level, version_id, program_id, cluster_id);

CREATE UNIQUE INDEX IF NOT EXISTS uq_curriculum_entries_natural
  ON curriculum_entries (
    version_id,
    level_code,
    year_level,
    COALESCE(semester, 0),
    COALESCE(program_id, 0),
    COALESCE(cluster_id, 0),
    subject_id,
    kind
  );

CREATE TABLE IF NOT EXISTS student_academic_profiles (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  level_code text NOT NULL REFERENCES education_levels(code) ON DELETE RESTRICT,
  year_level int NOT NULL,
  track text NULL CHECK (track IS NULL OR track IN ('ACADEMIC', 'TECHPRO')),
  primary_cluster_id int NULL REFERENCES shs_clusters(id) ON DELETE RESTRICT,
  extra_cluster_ids int[] NOT NULL DEFAULT '{}',
  department_code text NULL REFERENCES departments(code) ON DELETE RESTRICT,
  program_id int NULL REFERENCES programs(id) ON DELETE RESTRICT,
  updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

  -- Enforce level-specific integrity so stale fields can never be saved across level switches.
  CONSTRAINT chk_academic_profile_combo CHECK (
    (
      level_code = 'ELEM'
      AND year_level BETWEEN 1 AND 6
      AND track IS NULL
      AND primary_cluster_id IS NULL
      AND cardinality(extra_cluster_ids) = 0
      AND department_code IS NULL
      AND program_id IS NULL
    )
    OR (
      level_code = 'JHS'
      AND year_level BETWEEN 7 AND 10
      AND track IS NULL
      AND primary_cluster_id IS NULL
      AND cardinality(extra_cluster_ids) = 0
      AND department_code IS NULL
      AND program_id IS NULL
    )
    OR (
      level_code = 'SHS'
      AND year_level IN (11, 12)
      AND track IS NOT NULL
      AND primary_cluster_id IS NOT NULL
      AND department_code IS NULL
      AND program_id IS NULL
    )
    OR (
      level_code = 'COLLEGE'
      AND year_level BETWEEN 1 AND 6
      AND department_code IS NOT NULL
      AND program_id IS NOT NULL
      AND track IS NULL
      AND primary_cluster_id IS NULL
      AND cardinality(extra_cluster_ids) = 0
    )
  )
);

DROP TRIGGER IF EXISTS set_updated_at_student_academic_profiles ON student_academic_profiles;
CREATE TRIGGER set_updated_at_student_academic_profiles
  BEFORE UPDATE ON student_academic_profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
