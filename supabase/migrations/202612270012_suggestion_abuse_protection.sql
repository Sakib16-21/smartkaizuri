-- ==============================================================================
-- Migration 0012: Anti-Abuse Metadata & IP Blocking
-- Tracks server-derived IP, salted IP hash, user agent, approximate geo headers
-- (Vercel), and referer for website suggestions. Enables instant IP blocking.
-- ZERO public access — strictly SUPER_ADMIN / service_role only.
-- ==============================================================================

ALTER TABLE public.website_suggestions
  ADD COLUMN IF NOT EXISTS ip_address INET,
  ADD COLUMN IF NOT EXISTS ip_hash TEXT,
  ADD COLUMN IF NOT EXISTS user_agent TEXT,
  ADD COLUMN IF NOT EXISTS country TEXT,
  ADD COLUMN IF NOT EXISTS region TEXT,
  ADD COLUMN IF NOT EXISTS city TEXT,
  ADD COLUMN IF NOT EXISTS referer TEXT,
  ADD COLUMN IF NOT EXISTS is_spam BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_website_suggestions_ip_created
  ON public.website_suggestions(ip_hash, created_at DESC);

CREATE TABLE IF NOT EXISTS public.blocked_ips (
  ip_address INET PRIMARY KEY,
  reason_bn TEXT NOT NULL DEFAULT 'অপব্যবহার বা স্প্যাম চেষ্টা',
  blocked_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.blocked_ips ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.blocked_ips FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.blocked_ips TO authenticated;
GRANT ALL PRIVILEGES ON TABLE public.blocked_ips TO service_role;

CREATE POLICY "blocked_ips_super_admin_only" ON public.blocked_ips
  FOR ALL TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());
