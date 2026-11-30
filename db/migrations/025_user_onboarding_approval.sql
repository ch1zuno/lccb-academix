-- User onboarding & superadmin approval workflow for newly signed-in accounts.
-- Existing users default to 'approved' so seeded and active accounts keep working.

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS account_status text NOT NULL DEFAULT 'approved'
    CHECK (account_status IN ('onboarding', 'pending_approval', 'approved', 'rejected')),
  ADD COLUMN IF NOT EXISTS requested_role user_role,
  ADD COLUMN IF NOT EXISTS birthdate date,
  ADD COLUMN IF NOT EXISTS rejection_reason text;

CREATE INDEX IF NOT EXISTS idx_users_pending_approval
  ON users(created_at)
  WHERE account_status = 'pending_approval';
