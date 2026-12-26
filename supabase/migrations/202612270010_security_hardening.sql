-- ==============================================================================
-- Migration 0010: Security Hardening (Fix Direct Table Leaks, Persistent Lockouts
-- & Rate Limiting, Service Role Grants)
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Fix High Risk #1: Prevent anon from bypassing masked views on base tables
-- ------------------------------------------------------------------------------
REVOKE SELECT ON TABLE public.representatives FROM anon;
REVOKE SELECT ON TABLE public.development_projects FROM anon;

-- Recreate safe public views owned by migration definer (security_invoker = false)
-- so anon can read ONLY the explicitly masked public columns, never raw phone/email/budget.
DROP VIEW IF EXISTS public.public_representatives;
CREATE VIEW public.public_representatives
WITH (security_invoker = false) AS
SELECT
  id,
  ward_id,
  role_type,
  name_bn,
  name_en,
  designation_bn,
  CASE WHEN phone_is_public = true THEN public_phone ELSE NULL END AS public_phone,
  phone_is_public,
  CASE WHEN email_is_public = true THEN public_email ELSE NULL END AS public_email,
  email_is_public,
  photo_path,
  bio_bn,
  display_order,
  is_active,
  is_placeholder,
  updated_at
FROM public.representatives
WHERE is_active = true AND deleted_at IS NULL;

DROP VIEW IF EXISTS public.public_development_projects;
CREATE VIEW public.public_development_projects
WITH (security_invoker = false) AS
SELECT
  id,
  title_bn,
  title_en,
  category,
  ward_id,
  description_bn,
  description_en,
  CASE
    WHEN budget_is_verified = true AND budget_approved_for_public = true THEN budget_bdt
    ELSE NULL
  END AS budget_bdt,
  budget_is_verified,
  budget_approved_for_public,
  funding_source_bn,
  status,
  progress_percent,
  start_date,
  expected_completion_date,
  actual_completion_date,
  is_placeholder,
  created_at,
  updated_at
FROM public.development_projects
WHERE deleted_at IS NULL;

GRANT SELECT ON TABLE public.public_representatives TO anon, authenticated;
GRANT SELECT ON TABLE public.public_development_projects TO anon, authenticated;

-- ------------------------------------------------------------------------------
-- 2. Persistent Distributed Rate Limiting & Tracking Lockout Table (service_role only)
-- Survives Vercel serverless cold starts even when Upstash Redis is not configured.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.security_rate_limits (
  bucket_key TEXT PRIMARY KEY,
  hit_count INTEGER NOT NULL DEFAULT 1 CHECK (hit_count >= 0),
  window_reset_at TIMESTAMPTZ NOT NULL,
  locked_until TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.security_rate_limits ENABLE ROW LEVEL SECURITY;

-- Zero access for anon or authenticated; strictly server service_role only.
REVOKE ALL ON TABLE public.security_rate_limits FROM anon, authenticated;

CREATE INDEX IF NOT EXISTS idx_security_rate_limits_reset
  ON public.security_rate_limits(window_reset_at);

-- Atomic increment function (race-condition safe across concurrent requests).
CREATE OR REPLACE FUNCTION public.check_rate_limit(
  p_key TEXT,
  p_limit INTEGER,
  p_window_seconds INTEGER,
  p_lock_seconds INTEGER DEFAULT 0
)
RETURNS TABLE(allowed BOOLEAN, current_count INTEGER, retry_after_seconds INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_now TIMESTAMPTZ := now();
  v_row public.security_rate_limits%ROWTYPE;
BEGIN
  SELECT * INTO v_row
  FROM public.security_rate_limits
  WHERE bucket_key = p_key
  FOR UPDATE;

  IF NOT FOUND THEN
    INSERT INTO public.security_rate_limits (bucket_key, hit_count, window_reset_at, updated_at)
    VALUES (p_key, 1, v_now + make_interval(secs => p_window_seconds), v_now);
    RETURN QUERY SELECT true, 1, 0;
    RETURN;
  END IF;

  -- Active lockout check
  IF v_row.locked_until IS NOT NULL AND v_row.locked_until > v_now THEN
    RETURN QUERY SELECT false, v_row.hit_count, CEIL(EXTRACT(EPOCH FROM (v_row.locked_until - v_now)))::INTEGER;
    RETURN;
  END IF;

  -- Expired window resets count
  IF v_row.window_reset_at <= v_now THEN
    UPDATE public.security_rate_limits
    SET hit_count = 1,
        window_reset_at = v_now + make_interval(secs => p_window_seconds),
        locked_until = NULL,
        updated_at = v_now
    WHERE bucket_key = p_key;
    RETURN QUERY SELECT true, 1, 0;
    RETURN;
  END IF;

  -- Increment inside active window
  UPDATE public.security_rate_limits
  SET hit_count = v_row.hit_count + 1,
      locked_until = CASE
        WHEN (v_row.hit_count + 1) >= p_limit AND p_lock_seconds > 0
          THEN v_now + make_interval(secs => p_lock_seconds)
        ELSE v_row.locked_until
      END,
      updated_at = v_now
  WHERE bucket_key = p_key
  RETURNING * INTO v_row;

  IF v_row.hit_count > p_limit THEN
    RETURN QUERY SELECT
      false,
      v_row.hit_count,
      GREATEST(1, CEIL(EXTRACT(EPOCH FROM (COALESCE(v_row.locked_until, v_row.window_reset_at) - v_now)))::INTEGER);
    RETURN;
  END IF;

  RETURN QUERY SELECT true, v_row.hit_count, 0;
END;
$$;

REVOKE ALL ON FUNCTION public.check_rate_limit(TEXT, INTEGER, INTEGER, INTEGER) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_rate_limit(TEXT, INTEGER, INTEGER, INTEGER) TO service_role;

-- ------------------------------------------------------------------------------
-- 3. Explicit full server-only privileges for service_role (newer Supabase projects)
-- ------------------------------------------------------------------------------
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL ROUTINES IN SCHEMA public TO service_role;

-- Tighten anon privileges on system_settings so only public keys are readable
-- (already enforced by RLS policy system_settings_public_read).
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON ALL TABLES IN SCHEMA public FROM anon;

-- Ensure immutable audit_logs cannot be modified/deleted even by authenticated roles.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.audit_logs FROM authenticated;
