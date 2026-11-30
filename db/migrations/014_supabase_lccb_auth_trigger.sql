-- Migration 014: Supabase LCCB Google Auth Trigger
-- Enforces allowed institutional email domains on Supabase auth.users (@lccbonline.edu.ph, @lccbacolod.edu.ph)
-- Safe on non-Supabase PostgreSQL instances and non-owner pooler connections.

BEGIN;

CREATE OR REPLACE FUNCTION public.check_lccb_email_domain()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.email IS NULL OR (
    lower(NEW.email) NOT LIKE '%@lccbonline.edu.ph'
    AND lower(NEW.email) NOT LIKE '%@lccbacolod.edu.ph'
  ) THEN
    RAISE EXCEPTION 'Access denied: Only LCCB institutional accounts (@lccbonline.edu.ph or @lccbacolod.edu.ph) are permitted.';
  END IF;
  RETURN NEW;
END;
$$;

DO $$
BEGIN
  IF to_regclass('auth.users') IS NOT NULL THEN
    BEGIN
      DROP TRIGGER IF EXISTS enforce_lccb_email ON auth.users;
      CREATE TRIGGER enforce_lccb_email
        BEFORE INSERT OR UPDATE ON auth.users
        FOR EACH ROW
        EXECUTE FUNCTION public.check_lccb_email_domain();
    EXCEPTION WHEN insufficient_privilege THEN
      RAISE NOTICE 'Skipping auth.users trigger (insufficient privilege — run in Supabase SQL Editor if needed).';
    END;
  END IF;
END $$;

COMMIT;
