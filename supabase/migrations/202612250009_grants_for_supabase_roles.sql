-- ==============================================================================
-- Migration 0009: Explicit Schema & Table Grants for Supabase API Roles
-- Required on newer Supabase projects (sb_publishable_* / strict default grants).
-- Row Level Security (RLS) policies in 0008 strictly filter every allowed row.
-- ==============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- 1. ANON (unauthenticated public visitors): READ-ONLY on public catalog tables
GRANT SELECT ON TABLE
  public.wards,
  public.villages,
  public.institutions,
  public.representatives,
  public.availability,
  public.notices,
  public.notice_attachments,
  public.service_categories,
  public.services,
  public.development_projects,
  public.project_images,
  public.emergency_contacts,
  public.system_settings
TO anon;

GRANT SELECT ON TABLE
  public.public_representatives,
  public.public_development_projects
TO anon;

-- Explicitly ensure anon has ZERO direct access to private tables
REVOKE ALL ON TABLE
  public.profiles,
  public.permissions,
  public.role_permissions,
  public.complaints,
  public.complaint_attachments,
  public.complaint_updates,
  public.applications,
  public.application_attachments,
  public.application_updates,
  public.notifications,
  public.device_tokens,
  public.audit_logs
FROM anon;

-- 2. AUTHENTICATED (signed-in citizens & officials; RLS enforces exact permissions)
GRANT SELECT ON TABLE
  public.roles,
  public.permissions,
  public.role_permissions,
  public.audit_logs,
  public.public_representatives,
  public.public_development_projects
TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.wards,
  public.villages,
  public.institutions,
  public.representatives,
  public.availability,
  public.notices,
  public.notice_attachments,
  public.service_categories,
  public.services,
  public.complaints,
  public.complaint_attachments,
  public.complaint_updates,
  public.applications,
  public.application_attachments,
  public.application_updates,
  public.development_projects,
  public.project_images,
  public.emergency_contacts,
  public.notifications,
  public.device_tokens,
  public.system_settings
TO authenticated;

GRANT SELECT, UPDATE ON TABLE public.profiles TO authenticated;

-- 3. SERVICE_ROLE (strictly server-only admin client; bypasses RLS when granted)
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL ROUTINES IN SCHEMA public TO service_role;

-- 4. Allow RPC/RLS helper functions to execute safely
GRANT EXECUTE ON FUNCTION
  public.current_role_code(),
  public.current_ward_id(),
  public.is_super_admin(),
  public.is_staff(),
  public.has_permission(TEXT)
TO anon, authenticated, service_role;
