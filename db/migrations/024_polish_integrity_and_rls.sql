-- Migration 024: RLS defense-in-depth, integrity constraints, TRUNCATE guards, and hot-query indexes.
-- Safe to run on both fresh and existing hosted PostgreSQL / Supabase databases.

BEGIN;

-- 1. RLS & PostgREST lockdown on referral_documents, user_wallet_balances view, and future tables
DO $$
BEGIN
  IF to_regclass('public.referral_documents') IS NOT NULL THEN
    ALTER TABLE public.referral_documents ENABLE ROW LEVEL SECURITY;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
      REVOKE ALL ON public.referral_documents FROM anon;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
      REVOKE ALL ON public.referral_documents FROM authenticated;
    END IF;
  END IF;

  IF to_regclass('public.user_wallet_balances') IS NOT NULL THEN
    ALTER VIEW public.user_wallet_balances SET (security_invoker = true);
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
      REVOKE ALL ON public.user_wallet_balances FROM anon;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
      REVOKE ALL ON public.user_wallet_balances FROM authenticated;
    END IF;
  END IF;

  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM authenticated;
  END IF;
END $$;

-- 2. Fix contradictory referrals.faculty_id FK (NOT NULL + ON DELETE SET NULL -> ON DELETE RESTRICT)
ALTER TABLE referrals DROP CONSTRAINT IF EXISTS referrals_faculty_id_fkey;
ALTER TABLE referrals
  ADD CONSTRAINT referrals_faculty_id_fkey
  FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE RESTRICT;

-- 3. Enforce one check-in row per (session_id, user_id)
DELETE FROM session_check_ins a
 USING session_check_ins b
 WHERE a.session_id = b.session_id
   AND a.user_id = b.user_id
   AND (a.created_at > b.created_at OR (a.created_at = b.created_at AND a.id > b.id));

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conrelid = 'public.session_check_ins'::regclass
       AND conname = 'uq_session_check_ins_pair'
  ) THEN
    ALTER TABLE session_check_ins
      ADD CONSTRAINT uq_session_check_ins_pair UNIQUE (session_id, user_id);
  END IF;
END $$;

-- 4. Case-insensitive unique lookup indexes for users login (eliminates Seq Scan on users)
CREATE UNIQUE INDEX IF NOT EXISTS uq_users_lower_email
  ON users (LOWER(email));
CREATE UNIQUE INDEX IF NOT EXISTS uq_users_lower_custom_id
  ON users (LOWER(custom_id))
  WHERE custom_id IS NOT NULL;

-- 5. Block TRUNCATE on append-only tables (row triggers only catch UPDATE/DELETE)
DROP TRIGGER IF EXISTS points_ledger_no_truncate ON points_ledger;
CREATE TRIGGER points_ledger_no_truncate
  BEFORE TRUNCATE ON points_ledger
  FOR EACH STATEMENT EXECUTE FUNCTION forbid_ledger_change();

DROP TRIGGER IF EXISTS audit_log_no_truncate ON audit_log;
CREATE TRIGGER audit_log_no_truncate
  BEFORE TRUNCATE ON audit_log
  FOR EACH STATEMENT EXECUTE FUNCTION forbid_audit_change();

-- 6. Hot-query composite & partial indexes (verified via EXPLAIN ANALYZE)
CREATE INDEX IF NOT EXISTS idx_sessions_tutor_date_created
  ON sessions (tutor_id, date DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_learner_date_created
  ON sessions (learner_id, date DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_learner_subject_active
  ON sessions (learner_id, subject_id, date DESC, created_at DESC)
  WHERE status <> 'cancelled';
CREATE INDEX IF NOT EXISTS idx_referrals_faculty_created
  ON referrals (faculty_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_referrals_learner_created
  ON referrals (learner_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tutor_applications_user_created
  ON tutor_applications (user_id, created_at DESC);

COMMIT;
