-- Idempotent seed for DepEd MATATAG / BEC2016 / Strengthened SHS and LCCB College catalog.
-- College program-specific majors are loaded from db/seed/college_curriculum.csv via server/scripts/seed-academic.js.

BEGIN;

-- 1. Education levels
INSERT INTO education_levels (code, name, sort) VALUES
  ('ELEM', 'Elementary', 1),
  ('JHS', 'Junior High School', 2),
  ('SHS', 'Senior High School', 3),
  ('COLLEGE', 'College', 4)
ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name, sort = EXCLUDED.sort;

-- 2. Curriculum versions (active for SY 2026-2027)
INSERT INTO curriculum_versions (code, label, effective_sy) VALUES
  ('MATATAG', 'DepEd MATATAG Curriculum (Grades 1–9)', '2026-2027'),
  ('BEC2016', 'DepEd K to 12 BEC 2016 (Grade 10 until SY 2027-2028)', '2026-2027'),
  ('SHS_STRENGTHENED', 'DepEd Strengthened SHS Curriculum', '2026-2027'),
  ('CHED_2026', 'LCCB College CHED Curriculum', '2026-2027')
ON CONFLICT (code) DO UPDATE SET label = EXCLUDED.label, effective_sy = EXCLUDED.effective_sy;

-- 3. LCCB College schools (departments)
INSERT INTO departments (code, name) VALUES
  ('SBIT', 'School of Business & Information Technology'),
  ('SHTM', 'School of Hospitality & Tourism Management'),
  ('SARFAID', 'School of Architecture, Fine Arts & Interior Design'),
  ('SSLATE', 'School of Sciences, Liberal Arts & Teacher Education')
ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name;

-- 4. LCCB Undergraduate degree programs
INSERT INTO programs (department_code, name, years) VALUES
  -- SBIT
  ('SBIT', 'BSBA – Human Resource Management', 4),
  ('SBIT', 'BSBA – Marketing Management', 4),
  ('SBIT', 'BS Information Technology', 4),
  ('SBIT', 'BS Entertainment & Multimedia Computing', 4),
  ('SBIT', 'Bachelor of Library & Information Science (BLIS)', 4),
  -- SHTM
  ('SHTM', 'BS Hospitality Management', 4),
  ('SHTM', 'BS Hospitality Management – Culinary Arts', 4),
  ('SHTM', 'BS Tourism Management', 4),
  -- SARFAID
  ('SARFAID', 'BS Architecture', 5),
  ('SARFAID', 'BS Interior Design', 4),
  ('SARFAID', 'BFA – Advertising Arts', 4),
  ('SARFAID', 'BFA – Digital Media Arts', 4),
  ('SARFAID', 'BFA – Industrial Design', 4),
  ('SARFAID', 'BFA – Studio Arts', 4),
  ('SARFAID', 'BFA – Fashion Design', 4),
  -- SSLATE
  ('SSLATE', 'BS Psychology', 4),
  ('SSLATE', 'BA English Language Studies', 4),
  ('SSLATE', 'Bachelor of Elementary Education (BEEd)', 4),
  ('SSLATE', 'BSEd – English', 4),
  ('SSLATE', 'BSEd – Filipino', 4),
  ('SSLATE', 'BSEd – Mathematics', 4),
  ('SSLATE', 'BSEd – Science', 4)
ON CONFLICT (department_code, name) DO UPDATE SET years = EXCLUDED.years;

-- 5. Strengthened SHS Clusters (5 Academic + 10 TechPro)
INSERT INTO shs_clusters (track, name) VALUES
  ('ACADEMIC', 'Arts, Social Sciences, and Humanities'),
  ('ACADEMIC', 'Science, Technology, Engineering, and Mathematics (STEM)'),
  ('ACADEMIC', 'Sports, Health, and Wellness'),
  ('ACADEMIC', 'Business and Entrepreneurship'),
  ('ACADEMIC', 'Field Experience'),
  ('TECHPRO', 'Aesthetic, Wellness, and Human Care'),
  ('TECHPRO', 'Agri-Fishery Business and Food Innovation'),
  ('TECHPRO', 'Artisanry and Creative Enterprise'),
  ('TECHPRO', 'Automotive and Small Engine Technologies'),
  ('TECHPRO', 'Construction and Building Technologies'),
  ('TECHPRO', 'Creative Arts and Design Technologies'),
  ('TECHPRO', 'Hospitality and Tourism'),
  ('TECHPRO', 'Industrial Technologies'),
  ('TECHPRO', 'ICT Support and Computer Programming Technologies'),
  ('TECHPRO', 'Maritime Transport')
ON CONFLICT (track, name) DO NOTHING;

-- 6. Curriculum subjects (Elem, JHS, SHS Core/Electives, TechPro TODOs, CHED GE)
INSERT INTO curriculum_subjects (name) VALUES
  -- Elementary & JHS
  ('Language'),
  ('Reading and Literacy'),
  ('Mathematics'),
  ('Makabansa'),
  ('Good Manners and Right Conduct (GMRC)'),
  ('Filipino'),
  ('English'),
  ('Science'),
  ('Araling Panlipunan'),
  ('Music and Arts'),
  ('Physical Education and Health'),
  ('Edukasyong Pantahanan at Pangkabuhayan (EPP)'),
  ('Technology and Livelihood Education (TLE)'),
  ('Values Education'),
  ('MAPEH'),
  ('Edukasyon sa Pagpapakatao'),
  -- SHS Grade 11 Core
  ('Effective Communication / Mabisang Komunikasyon'),
  ('Life and Career Skills'),
  ('General Mathematics'),
  ('General Science'),
  ('Pag-aaral ng Kasaysayan at Lipunang Pilipino'),
  -- SHS ASSH Electives
  ('Citizenship and Civic Engagement'),
  ('Contemporary Literature 1 and 2'),
  ('Creative Composition 1 and 2 (Malikhaing Pagsulat)'),
  ('Introduction to the Philosophy of the Human Person'),
  ('Philippine Politics and Governance'),
  ('The Social Sciences in Theory and Practice'),
  ('Leadership and Management in the Arts'),
  -- SHS Business & Entrepreneurship Electives
  ('Basic Accounting'),
  ('Business Finance and Income Taxation'),
  ('Business Economics'),
  ('Introduction to Organization and Management'),
  ('Contemporary Marketing'),
  ('Entrepreneurship'),
  -- SHS STEM Electives
  ('Finite Mathematics 1 and 2'),
  ('Biology 1 and 2'),
  ('Chemistry 1 and 2'),
  ('Earth and Space Science 1 and 2'),
  ('Physics 1 and 2'),
  -- SHS Sports, Health, and Wellness Electives
  ('Exercise and Sports Programming'),
  ('Introduction to Human Movement'),
  ('Safety and First Aid'),
  ('Sports Activity Management'),
  ('Sports Coaching'),
  ('Sports Officiating'),
  -- SHS Field Experience
  ('Field Exposure (in-campus and off-campus)'),
  ('Work Immersion'),
  -- TechPro TODO placeholder
  ('TODO: TechPro cluster electives (per DepEd Strengthened SHS guide)'),
  -- College CHED Shared General Education (Years 1 & 2)
  ('Understanding the Self'),
  ('Readings in Philippine History'),
  ('The Contemporary World'),
  ('Mathematics in the Modern World'),
  ('Purposive Communication'),
  ('Art Appreciation'),
  ('Science, Technology, and Society'),
  ('Ethics'),
  ('The Life and Works of Rizal'),
  ('Physical Education 1'),
  ('Physical Education 2'),
  ('Physical Education 3'),
  ('Physical Education 4'),
  ('NSTP 1'),
  ('NSTP 2')
ON CONFLICT (name) DO NOTHING;

-- Helper block to insert curriculum_entries cleanly without duplicate rows.
DO $$
DECLARE
  v_matatag int := (SELECT id FROM curriculum_versions WHERE code = 'MATATAG');
  v_bec2016 int := (SELECT id FROM curriculum_versions WHERE code = 'BEC2016');
  v_shs int := (SELECT id FROM curriculum_versions WHERE code = 'SHS_STRENGTHENED');
  v_ched int := (SELECT id FROM curriculum_versions WHERE code = 'CHED_2026');
  c_assh int := (SELECT id FROM shs_clusters WHERE name = 'Arts, Social Sciences, and Humanities');
  c_bus int := (SELECT id FROM shs_clusters WHERE name = 'Business and Entrepreneurship');
  c_stem int := (SELECT id FROM shs_clusters WHERE name = 'Science, Technology, Engineering, and Mathematics (STEM)');
  c_sports int := (SELECT id FROM shs_clusters WHERE name = 'Sports, Health, and Wellness');
  c_field int := (SELECT id FROM shs_clusters WHERE name = 'Field Experience');
  r_cluster record;
  g int;
BEGIN
  -- Elementary Grade 1 (MATATAG)
  INSERT INTO curriculum_entries (version_id, level_code, year_level, subject_id, kind, sort)
  SELECT v_matatag, 'ELEM', 1, s.id, 'core', x.sort
  FROM (VALUES
    ('Language', 1),
    ('Reading and Literacy', 2),
    ('Mathematics', 3),
    ('Makabansa', 4),
    ('Good Manners and Right Conduct (GMRC)', 5)
  ) AS x(name, sort)
  JOIN curriculum_subjects s ON s.name = x.name
  ON CONFLICT DO NOTHING;

  -- Elementary Grade 2 (MATATAG)
  INSERT INTO curriculum_entries (version_id, level_code, year_level, subject_id, kind, sort)
  SELECT v_matatag, 'ELEM', 2, s.id, 'core', x.sort
  FROM (VALUES
    ('Filipino', 1),
    ('English', 2),
    ('Mathematics', 3),
    ('Makabansa', 4),
    ('Good Manners and Right Conduct (GMRC)', 5)
  ) AS x(name, sort)
  JOIN curriculum_subjects s ON s.name = x.name
  ON CONFLICT DO NOTHING;

  -- Elementary Grade 3 (MATATAG)
  INSERT INTO curriculum_entries (version_id, level_code, year_level, subject_id, kind, sort)
  SELECT v_matatag, 'ELEM', 3, s.id, 'core', x.sort
  FROM (VALUES
    ('Filipino', 1),
    ('English', 2),
    ('Mathematics', 3),
    ('Science', 4),
    ('Makabansa', 5),
    ('Good Manners and Right Conduct (GMRC)', 6)
  ) AS x(name, sort)
  JOIN curriculum_subjects s ON s.name = x.name
  ON CONFLICT DO NOTHING;

  -- Elementary Grades 4 to 6 (MATATAG)
  FOREACH g IN ARRAY ARRAY[4, 5, 6] LOOP
    INSERT INTO curriculum_entries (version_id, level_code, year_level, subject_id, kind, sort)
    SELECT v_matatag, 'ELEM', g, s.id, 'core', x.sort
    FROM (VALUES
      ('Filipino', 1),
      ('English', 2),
      ('Mathematics', 3),
      ('Science', 4),
      ('Araling Panlipunan', 5),
      ('Music and Arts', 6),
      ('Physical Education and Health', 7),
      ('Edukasyong Pantahanan at Pangkabuhayan (EPP)', 8),
      ('Good Manners and Right Conduct (GMRC)', 9)
    ) AS x(name, sort)
    JOIN curriculum_subjects s ON s.name = x.name
    ON CONFLICT DO NOTHING;
  END LOOP;

  -- Junior High Grades 7 to 9 (MATATAG)
  FOREACH g IN ARRAY ARRAY[7, 8, 9] LOOP
    INSERT INTO curriculum_entries (version_id, level_code, year_level, subject_id, kind, sort)
    SELECT v_matatag, 'JHS', g, s.id, 'core', x.sort
    FROM (VALUES
      ('Filipino', 1),
      ('English', 2),
      ('Mathematics', 3),
      ('Science', 4),
      ('Araling Panlipunan', 5),
      ('Music and Arts', 6),
      ('Physical Education and Health', 7),
      ('Technology and Livelihood Education (TLE)', 8),
      ('Values Education', 9)
    ) AS x(name, sort)
    JOIN curriculum_subjects s ON s.name = x.name
    ON CONFLICT DO NOTHING;
  END LOOP;

  -- Junior High Grade 10 (BEC2016 until SY 2027-2028)
  INSERT INTO curriculum_entries (version_id, level_code, year_level, subject_id, kind, sort)
  SELECT v_bec2016, 'JHS', 10, s.id, 'core', x.sort
  FROM (VALUES
    ('Filipino', 1),
    ('English', 2),
    ('Mathematics', 3),
    ('Science', 4),
    ('Araling Panlipunan', 5),
    ('MAPEH', 6),
    ('Edukasyon sa Pagpapakatao', 7),
    ('Technology and Livelihood Education (TLE)', 8)
  ) AS x(name, sort)
  JOIN curriculum_subjects s ON s.name = x.name
  ON CONFLICT DO NOTHING;

  -- Senior High Grade 11 Core (5 subjects for everyone, cluster_id NULL)
  INSERT INTO curriculum_entries (version_id, level_code, year_level, cluster_id, subject_id, kind, sort)
  SELECT v_shs, 'SHS', 11, NULL, s.id, 'core', x.sort
  FROM (VALUES
    ('Effective Communication / Mabisang Komunikasyon', 1),
    ('Life and Career Skills', 2),
    ('General Mathematics', 3),
    ('General Science', 4),
    ('Pag-aaral ng Kasaysayan at Lipunang Pilipino', 5)
  ) AS x(name, sort)
  JOIN curriculum_subjects s ON s.name = x.name
  ON CONFLICT DO NOTHING;

  -- Senior High Electives (seeded for both Grade 11 and Grade 12; Grade 12 visibility governed by GRADE12_STRENGTHENED flag)
  FOREACH g IN ARRAY ARRAY[11, 12] LOOP
    -- ASSH
    INSERT INTO curriculum_entries (version_id, level_code, year_level, cluster_id, subject_id, kind, sort)
    SELECT v_shs, 'SHS', g, c_assh, s.id, 'elective', x.sort
    FROM (VALUES
      ('Citizenship and Civic Engagement', 1),
      ('Contemporary Literature 1 and 2', 2),
      ('Creative Composition 1 and 2 (Malikhaing Pagsulat)', 3),
      ('Introduction to the Philosophy of the Human Person', 4),
      ('Philippine Politics and Governance', 5),
      ('The Social Sciences in Theory and Practice', 6),
      ('Leadership and Management in the Arts', 7)
    ) AS x(name, sort)
    JOIN curriculum_subjects s ON s.name = x.name
    ON CONFLICT DO NOTHING;

    -- Business & Entrepreneurship
    INSERT INTO curriculum_entries (version_id, level_code, year_level, cluster_id, subject_id, kind, sort)
    SELECT v_shs, 'SHS', g, c_bus, s.id, 'elective', x.sort
    FROM (VALUES
      ('Basic Accounting', 1),
      ('Business Finance and Income Taxation', 2),
      ('Business Economics', 3),
      ('Introduction to Organization and Management', 4),
      ('Contemporary Marketing', 5),
      ('Entrepreneurship', 6)
    ) AS x(name, sort)
    JOIN curriculum_subjects s ON s.name = x.name
    ON CONFLICT DO NOTHING;

    -- STEM
    INSERT INTO curriculum_entries (version_id, level_code, year_level, cluster_id, subject_id, kind, sort)
    SELECT v_shs, 'SHS', g, c_stem, s.id, 'elective', x.sort
    FROM (VALUES
      ('Finite Mathematics 1 and 2', 1),
      ('Biology 1 and 2', 2),
      ('Chemistry 1 and 2', 3),
      ('Earth and Space Science 1 and 2', 4),
      ('Physics 1 and 2', 5)
    ) AS x(name, sort)
    JOIN curriculum_subjects s ON s.name = x.name
    ON CONFLICT DO NOTHING;

    -- Sports, Health, and Wellness
    INSERT INTO curriculum_entries (version_id, level_code, year_level, cluster_id, subject_id, kind, sort)
    SELECT v_shs, 'SHS', g, c_sports, s.id, 'elective', x.sort
    FROM (VALUES
      ('Exercise and Sports Programming', 1),
      ('Introduction to Human Movement', 2),
      ('Safety and First Aid', 3),
      ('Sports Activity Management', 4),
      ('Sports Coaching', 5),
      ('Sports Officiating', 6)
    ) AS x(name, sort)
    JOIN curriculum_subjects s ON s.name = x.name
    ON CONFLICT DO NOTHING;

    -- Field Experience
    INSERT INTO curriculum_entries (version_id, level_code, year_level, cluster_id, subject_id, kind, sort)
    SELECT v_shs, 'SHS', g, c_field, s.id, 'elective', x.sort
    FROM (VALUES
      ('Field Exposure (in-campus and off-campus)', 1),
      ('Work Immersion', 2)
    ) AS x(name, sort)
    JOIN curriculum_subjects s ON s.name = x.name
    ON CONFLICT DO NOTHING;

    -- TechPro placeholder rows (editable by Superadmin)
    FOR r_cluster IN SELECT id FROM shs_clusters WHERE track = 'TECHPRO' LOOP
      INSERT INTO curriculum_entries (version_id, level_code, year_level, cluster_id, subject_id, kind, sort)
      SELECT v_shs, 'SHS', g, r_cluster.id, s.id, 'elective', 1
      FROM curriculum_subjects s
      WHERE s.name = 'TODO: TechPro cluster electives (per DepEd Strengthened SHS guide)'
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- College Shared CHED General Education (Years 1 & 2, program_id NULL)
  INSERT INTO curriculum_entries (version_id, level_code, year_level, semester, program_id, subject_id, kind, sort)
  SELECT v_ched, 'COLLEGE', x.yr, x.sem, NULL, s.id, 'core', x.sort
  FROM (VALUES
    (1, 1, 'Understanding the Self', 1),
    (1, 1, 'Readings in Philippine History', 2),
    (1, 1, 'Mathematics in the Modern World', 3),
    (1, 1, 'Purposive Communication', 4),
    (1, 1, 'Physical Education 1', 5),
    (1, 1, 'NSTP 1', 6),
    (1, 2, 'The Contemporary World', 1),
    (1, 2, 'Art Appreciation', 2),
    (1, 2, 'Science, Technology, and Society', 3),
    (1, 2, 'Physical Education 2', 4),
    (1, 2, 'NSTP 2', 5),
    (2, 1, 'Ethics', 1),
    (2, 1, 'Physical Education 3', 2),
    (2, 2, 'The Life and Works of Rizal', 1),
    (2, 2, 'Physical Education 4', 2)
  ) AS x(yr, sem, name, sort)
  JOIN curriculum_subjects s ON s.name = x.name
  ON CONFLICT DO NOTHING;
END $$;

COMMIT;
