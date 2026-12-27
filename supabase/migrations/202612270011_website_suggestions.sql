-- ==============================================================================
-- Migration 0011: Citizen Website Improvement Suggestions
-- Allows ordinary citizens to suggest updates/improvements for the website.
-- Personal contact info (name/phone) is optional and strictly private.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.website_suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  suggester_name TEXT,
  suggester_phone TEXT,
  category TEXT NOT NULL DEFAULT 'NEW_FEATURE' CHECK (
    category IN (
      'NEW_FEATURE', 'DESIGN', 'INFORMATION', 'BUG_FIX', 'MOBILE_EXPERIENCE', 'OTHER'
    )
  ),
  title TEXT NOT NULL,
  suggestion_text TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'NEW' CHECK (
    status IN ('NEW', 'REVIEWED', 'PLANNED', 'COMPLETED', 'DECLINED')
  ),
  admin_note_bn TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_website_suggestions_updated_at
  BEFORE UPDATE ON public.website_suggestions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_website_suggestions_status_created
  ON public.website_suggestions(status, created_at DESC);

ALTER TABLE public.website_suggestions ENABLE ROW LEVEL SECURITY;

-- Zero direct access for unauthenticated public visitors.
-- Public submissions go strictly through rate-limited POST /api/v1/suggestions.
REVOKE ALL ON TABLE public.website_suggestions FROM anon;

GRANT SELECT, UPDATE ON TABLE public.website_suggestions TO authenticated;
GRANT ALL PRIVILEGES ON TABLE public.website_suggestions TO service_role;

CREATE POLICY "website_suggestions_staff_read" ON public.website_suggestions
  FOR SELECT TO authenticated
  USING (
    public.is_super_admin()
    OR public.current_role_code() IN ('CHAIRMAN', 'SECRETARY')
  );

CREATE POLICY "website_suggestions_staff_update" ON public.website_suggestions
  FOR UPDATE TO authenticated
  USING (
    public.is_super_admin()
    OR public.current_role_code() IN ('CHAIRMAN', 'SECRETARY')
  )
  WITH CHECK (
    public.is_super_admin()
    OR public.current_role_code() IN ('CHAIRMAN', 'SECRETARY')
  );
