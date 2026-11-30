-- Migration 023: Encrypted Student Records & Referral Supporting Documents
-- Protects sensitive school records (transcripts, certificates, grades, referral remediation notes)
-- with authenticated encryption at rest (AES-256-GCM) and tamper-proof SHA-256 integrity verification.

BEGIN;

-- 1. Add encryption metadata to tutor application documents
ALTER TABLE application_documents
  ADD COLUMN IF NOT EXISTS is_encrypted boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS sha256_hash text,
  ADD COLUMN IF NOT EXISTS encrypted_size_bytes int;

-- 2. Create referral supporting documents table for confidential intervention files
CREATE TABLE IF NOT EXISTS referral_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_id uuid NOT NULL REFERENCES referrals(id) ON DELETE CASCADE,
  uploader_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  mime_type text NOT NULL,
  size_bytes int NOT NULL CHECK (size_bytes > 0),
  encrypted_size_bytes int,
  is_encrypted boolean NOT NULL DEFAULT true,
  sha256_hash text,
  data bytea,
  r2_key text,
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_referral_documents_referral ON referral_documents(referral_id);
CREATE INDEX IF NOT EXISTS idx_referral_documents_r2_key ON referral_documents(r2_key);

ALTER TABLE public.referral_documents ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON public.referral_documents FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON public.referral_documents FROM authenticated;
  END IF;
END $$;

COMMIT;
