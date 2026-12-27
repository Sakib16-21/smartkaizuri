-- ==============================================================================
-- Migration 0001: Extensions & Shared Trigger Utilities
-- Project: Smart Kaizuri – Digital Union Parishad
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Shared trigger function to automatically maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
-- ==============================================================================
-- Migration 0002: RBAC (Roles, Permissions, Role-Permissions), Wards & Profiles
-- ==============================================================================

CREATE TABLE public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE CHECK (
    code IN ('SUPER_ADMIN', 'CHAIRMAN', 'SECRETARY', 'MEMBER', 'CITIZEN')
  ),
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description_bn TEXT,
  is_system BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  module TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  description_en TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.role_permissions (
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE public.wards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ward_number SMALLINT NOT NULL UNIQUE CHECK (ward_number BETWEEN 1 AND 9),
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  boundary_note_bn TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

-- Note: Passwords are never stored here. Authentication is handled solely by Supabase Auth.
-- Never store unencrypted raw NID numbers on this table.
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES public.roles(id),
  ward_id UUID REFERENCES public.wards(id) ON DELETE SET NULL,
  full_name_bn TEXT NOT NULL DEFAULT '',
  full_name_en TEXT,
  phone TEXT,
  designation_bn TEXT,
  avatar_path TEXT,
  preferred_locale TEXT NOT NULL DEFAULT 'bn' CHECK (preferred_locale IN ('bn', 'en')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  deletion_requested_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- ==============================================================================
-- Migration 0003: Villages, Institutions, Representatives & Manual Availability
-- ==============================================================================

CREATE TABLE public.villages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ward_id UUID NOT NULL REFERENCES public.wards(id) ON DELETE CASCADE,
  name_bn TEXT NOT NULL,
  name_en TEXT,
  population_estimate INTEGER CHECK (population_estimate IS NULL OR population_estimate >= 0),
  is_verified BOOLEAN NOT NULL DEFAULT false,
  is_placeholder BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE public.institutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ward_id UUID NOT NULL REFERENCES public.wards(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (
    type IN ('SCHOOL', 'MADRASA', 'MOSQUE', 'MARKET', 'CLINIC', 'GOVT_OFFICE', 'OTHER')
  ),
  name_bn TEXT NOT NULL,
  name_en TEXT,
  note_bn TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  is_placeholder BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE public.representatives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  ward_id UUID REFERENCES public.wards(id) ON DELETE SET NULL,
  role_type TEXT NOT NULL CHECK (
    role_type IN ('CHAIRMAN', 'SECRETARY', 'MEMBER', 'RESERVED_MEMBER', 'STAFF')
  ),
  name_bn TEXT NOT NULL,
  name_en TEXT,
  designation_bn TEXT NOT NULL,
  public_phone TEXT,
  phone_is_public BOOLEAN NOT NULL DEFAULT false,
  public_email TEXT,
  email_is_public BOOLEAN NOT NULL DEFAULT false,
  photo_path TEXT,
  bio_bn TEXT,
  term_start DATE,
  term_end DATE,
  display_order SMALLINT NOT NULL DEFAULT 100,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_placeholder BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

-- Availability is strictly manually reported by authorized users.
-- No automated attendance claims or location tracking fields are stored.
CREATE TABLE public.availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  representative_id UUID NOT NULL UNIQUE REFERENCES public.representatives(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'OFFICE_CLOSED' CHECK (
    status IN ('PRESENT', 'ABSENT', 'OUT_OF_OFFICE', 'ON_LEAVE', 'OFFICE_CLOSED')
  ),
  status_note_bn TEXT,
  expected_return_at TIMESTAMPTZ,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- ==============================================================================
-- Migration 0004: Digital Notice Board & Citizen Service Directory
-- ==============================================================================

CREATE TABLE public.notices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_bn TEXT NOT NULL,
  title_en TEXT,
  summary_bn TEXT,
  body_bn TEXT NOT NULL,
  body_en TEXT,
  category TEXT NOT NULL DEFAULT 'GENERAL' CHECK (
    category IN (
      'GENERAL', 'URGENT', 'SERVICE', 'DEVELOPMENT',
      'MEETING', 'TENDER', 'PUBLIC_HEALTH', 'OTHER'
    )
  ),
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (
    status IN ('DRAFT', 'PENDING_APPROVAL', 'PUBLISHED', 'ARCHIVED')
  ),
  is_important BOOLEAN NOT NULL DEFAULT false,
  ward_id UUID REFERENCES public.wards(id) ON DELETE SET NULL,
  published_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_placeholder BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE public.notice_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_id UUID NOT NULL REFERENCES public.notices(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  mime_type TEXT NOT NULL CHECK (
    mime_type IN ('application/pdf', 'image/jpeg', 'image/png', 'image/webp')
  ),
  file_size_bytes INTEGER NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 5242880),
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.service_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  icon_name TEXT NOT NULL DEFAULT 'FileText',
  display_order SMALLINT NOT NULL DEFAULT 100,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Fees and processing times carry explicit verification flags.
-- Unverified entries must remain clearly flagged to citizens.
CREATE TABLE public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES public.service_categories(id) ON DELETE RESTRICT,
  slug TEXT NOT NULL UNIQUE,
  name_bn TEXT NOT NULL,
  name_en TEXT,
  short_desc_bn TEXT,
  description_bn TEXT NOT NULL,
  description_en TEXT,
  eligibility_bn TEXT,
  required_docs_bn JSONB NOT NULL DEFAULT '[]'::jsonb,
  official_fee_bdt NUMERIC(10, 2) CHECK (official_fee_bdt IS NULL OR official_fee_bdt >= 0),
  fee_note_bn TEXT,
  fee_is_verified BOOLEAN NOT NULL DEFAULT false,
  processing_time_bn TEXT,
  processing_is_verified BOOLEAN NOT NULL DEFAULT false,
  application_procedure_bn TEXT,
  responsible_office_bn TEXT,
  contact_info_bn TEXT,
  supports_online_application BOOLEAN NOT NULL DEFAULT false,
  is_placeholder BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order SMALLINT NOT NULL DEFAULT 100,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);
-- ==============================================================================
-- Migration 0005: Complaints & Citizen Applications
-- ==============================================================================

CREATE TABLE public.complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_number TEXT NOT NULL UNIQUE,
  -- Salted HMAC-SHA256 hash of verification secret (e.g. phone last 4 or PIN) for guest tracking.
  verification_hash TEXT NOT NULL,
  citizen_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  complainant_name TEXT NOT NULL,
  complainant_phone TEXT NOT NULL,
  complainant_contact_verified BOOLEAN NOT NULL DEFAULT false,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN ('ROAD', 'DRAINAGE', 'WATER', 'PUBLIC_FACILITY', 'SERVICE_DELAY', 'OTHER')
  ),
  description TEXT NOT NULL,
  ward_id UUID NOT NULL REFERENCES public.wards(id) ON DELETE RESTRICT,
  location_description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'SUBMITTED' CHECK (
    status IN ('SUBMITTED', 'UNDER_REVIEW', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED')
  ),
  priority TEXT NOT NULL DEFAULT 'NORMAL' CHECK (priority IN ('LOW', 'NORMAL', 'HIGH')),
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  assigned_ward_id UUID REFERENCES public.wards(id) ON DELETE SET NULL,
  rejected_reason_bn TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE public.complaint_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  mime_type TEXT NOT NULL CHECK (mime_type IN ('image/jpeg', 'image/png', 'image/webp')),
  file_size_bytes INTEGER NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 3145728),
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.complaint_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  old_status TEXT,
  new_status TEXT NOT NULL CHECK (
    new_status IN ('SUBMITTED', 'UNDER_REVIEW', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED')
  ),
  note_bn TEXT NOT NULL,
  is_public_note BOOLEAN NOT NULL DEFAULT true,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_number TEXT NOT NULL UNIQUE,
  citizen_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE RESTRICT,
  ward_id UUID NOT NULL REFERENCES public.wards(id) ON DELETE RESTRICT,
  applicant_name TEXT NOT NULL,
  applicant_phone TEXT NOT NULL,
  form_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'SUBMITTED' CHECK (
    status IN (
      'SUBMITTED', 'UNDER_REVIEW', 'DOCUMENTS_NEEDED',
      'APPROVED', 'READY_FOR_COLLECTION', 'REJECTED', 'CANCELLED'
    )
  ),
  fee_status TEXT NOT NULL DEFAULT 'NOT_APPLICABLE' CHECK (
    fee_status IN ('NOT_APPLICABLE', 'UNPAID', 'VERIFIED')
  ),
  official_note_bn TEXT,
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  decided_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE public.application_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  doc_label_bn TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  mime_type TEXT NOT NULL CHECK (
    mime_type IN ('application/pdf', 'image/jpeg', 'image/png', 'image/webp')
  ),
  file_size_bytes INTEGER NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 5242880),
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.application_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  old_status TEXT,
  new_status TEXT NOT NULL CHECK (
    new_status IN (
      'SUBMITTED', 'UNDER_REVIEW', 'DOCUMENTS_NEEDED',
      'APPROVED', 'READY_FOR_COLLECTION', 'REJECTED', 'CANCELLED'
    )
  ),
  note_bn TEXT NOT NULL,
  is_public_note BOOLEAN NOT NULL DEFAULT true,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- ==============================================================================
-- Migration 0006: Development Projects, Emergency Contacts, Notifications, Audit & Settings
-- ==============================================================================

CREATE TABLE public.development_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_bn TEXT NOT NULL,
  title_en TEXT,
  category TEXT NOT NULL CHECK (
    category IN (
      'ROAD', 'CULVERT_BRIDGE', 'DRAINAGE', 'WATER_SANITATION',
      'EDUCATION', 'HEALTH', 'AGRICULTURE', 'ELECTRICITY', 'OTHER'
    )
  ),
  -- NULL ward_id indicates a union-wide project.
  ward_id UUID REFERENCES public.wards(id) ON DELETE SET NULL,
  description_bn TEXT NOT NULL,
  description_en TEXT,
  -- Never published publicly unless both verification & approval flags are TRUE.
  budget_bdt NUMERIC(14, 2) CHECK (budget_bdt IS NULL OR budget_bdt >= 0),
  budget_is_verified BOOLEAN NOT NULL DEFAULT false,
  budget_approved_for_public BOOLEAN NOT NULL DEFAULT false,
  funding_source_bn TEXT,
  status TEXT NOT NULL DEFAULT 'PLANNED' CHECK (
    status IN ('PLANNED', 'ONGOING', 'COMPLETED', 'SUSPENDED')
  ),
  progress_percent SMALLINT NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  start_date DATE,
  expected_completion_date DATE,
  actual_completion_date DATE,
  is_placeholder BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE public.project_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.development_projects(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  caption_bn TEXT,
  display_order SMALLINT NOT NULL DEFAULT 100,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.emergency_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL CHECK (
    category IN (
      'UP_OFFICE', 'CHAIRMAN', 'SECRETARY', 'POLICE', 'FIRE',
      'AMBULANCE', 'HOSPITAL', 'DISASTER', 'ELECTRICITY', 'OTHER'
    )
  ),
  title_bn TEXT NOT NULL,
  title_en TEXT,
  phone TEXT NOT NULL,
  alternate_phone TEXT,
  note_bn TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  is_public BOOLEAN NOT NULL DEFAULT true,
  display_order SMALLINT NOT NULL DEFAULT 100,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (
    type IN ('NOTICE', 'COMPLAINT_UPDATE', 'APPLICATION_UPDATE', 'SYSTEM')
  ),
  title_bn TEXT NOT NULL,
  body_bn TEXT NOT NULL,
  resource_type TEXT,
  resource_id UUID,
  is_read BOOLEAN NOT NULL DEFAULT false,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Push notification token registry for future React Native / Expo Android app.
CREATE TABLE public.device_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('ANDROID', 'IOS', 'WEB')),
  push_token TEXT NOT NULL UNIQUE,
  device_label TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Append-only immutable audit log.
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_role_code TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  old_data JSONB,
  new_data JSONB,
  ip_address INET,
  user_agent TEXT,
  request_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.system_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  category TEXT NOT NULL DEFAULT 'general',
  is_public BOOLEAN NOT NULL DEFAULT false,
  description_bn TEXT,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Public-safe view masking unverified/unapproved budgets.
CREATE OR REPLACE VIEW public.public_development_projects
WITH (security_invoker = true) AS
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
-- ==============================================================================
-- Migration 0007: Performance Indexes, Updated-At Triggers & Security Triggers
-- ==============================================================================

-- Updated-at triggers
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'roles', 'permissions', 'wards', 'profiles', 'villages', 'institutions',
    'representatives', 'availability', 'notices', 'service_categories', 'services',
    'complaints', 'applications', 'development_projects', 'emergency_contacts',
    'device_tokens', 'system_settings'
  ]
  LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      tbl, tbl
    );
  END LOOP;
END;
$$;

-- Performance indexes
CREATE INDEX idx_profiles_role_id ON public.profiles(role_id);
CREATE INDEX idx_profiles_ward_id ON public.profiles(ward_id);

CREATE INDEX idx_villages_ward_id ON public.villages(ward_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_institutions_ward_id ON public.institutions(ward_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_representatives_ward_active ON public.representatives(ward_id, is_active, display_order) WHERE deleted_at IS NULL;

CREATE INDEX idx_notices_published_feed ON public.notices(published_at DESC)
  WHERE status = 'PUBLISHED' AND deleted_at IS NULL;
CREATE INDEX idx_notices_category_status ON public.notices(category, status, published_at DESC)
  WHERE deleted_at IS NULL;
CREATE INDEX idx_notices_title_trgm ON public.notices USING gin (title_bn gin_trgm_ops);
CREATE INDEX idx_notices_summary_trgm ON public.notices USING gin (summary_bn gin_trgm_ops);

CREATE INDEX idx_services_category_active ON public.services(category_id, display_order)
  WHERE is_active = true AND deleted_at IS NULL;
CREATE INDEX idx_services_name_trgm ON public.services USING gin (name_bn gin_trgm_ops);

CREATE INDEX idx_complaints_status_ward_created ON public.complaints(status, ward_id, created_at DESC)
  WHERE deleted_at IS NULL;
CREATE INDEX idx_complaints_assigned_status ON public.complaints(assigned_to, status)
  WHERE deleted_at IS NULL;
CREATE INDEX idx_complaints_citizen_created ON public.complaints(citizen_id, created_at DESC)
  WHERE citizen_id IS NOT NULL AND deleted_at IS NULL;
CREATE INDEX idx_complaint_updates_complaint ON public.complaint_updates(complaint_id, created_at DESC);

CREATE INDEX idx_applications_citizen_created ON public.applications(citizen_id, created_at DESC)
  WHERE deleted_at IS NULL;
CREATE INDEX idx_applications_status_service ON public.applications(status, service_id, created_at DESC)
  WHERE deleted_at IS NULL;
CREATE INDEX idx_application_updates_application ON public.application_updates(application_id, created_at DESC);

CREATE INDEX idx_projects_ward_status ON public.development_projects(ward_id, status)
  WHERE deleted_at IS NULL;
CREATE INDEX idx_emergency_contacts_public ON public.emergency_contacts(display_order)
  WHERE is_public = true AND is_verified = true;

CREATE INDEX idx_notifications_user_unread ON public.notifications(user_id, created_at DESC)
  WHERE is_read = false;
CREATE INDEX idx_notifications_user_all ON public.notifications(user_id, created_at DESC);
CREATE INDEX idx_device_tokens_user_active ON public.device_tokens(user_id)
  WHERE is_active = true;

CREATE INDEX idx_audit_logs_created ON public.audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_actor ON public.audit_logs(actor_id, created_at DESC);

-- ==============================================================================
-- Auth Provisioning Trigger: ALWAYS assigns CITIZEN role (never trusts client role)
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_citizen_role_id UUID;
  v_full_name TEXT;
BEGIN
  SELECT id INTO v_citizen_role_id
  FROM public.roles
  WHERE code = 'CITIZEN'
  LIMIT 1;

  IF v_citizen_role_id IS NULL THEN
    RAISE EXCEPTION 'CITIZEN role must be seeded before user signup.';
  END IF;

  v_full_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name_bn'), ''),
    NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''),
    ''
  );

  INSERT INTO public.profiles (id, role_id, full_name_bn, preferred_locale)
  VALUES (NEW.id, v_citizen_role_id, LEFT(v_full_name, 120), 'bn')
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
-- ==============================================================================
-- Migration 0008: RBAC Helper Functions, Row Level Security & Storage Buckets
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. SECURITY DEFINER Helper Functions (avoid recursive RLS)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.current_role_code()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT r.code
  FROM public.profiles p
  JOIN public.roles r ON r.id = p.role_id
  WHERE p.id = auth.uid() AND p.is_active = true
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_ward_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.ward_id
  FROM public.profiles p
  WHERE p.id = auth.uid() AND p.is_active = true
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.current_role_code() = 'SUPER_ADMIN', false);
$$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    public.current_role_code() IN ('SUPER_ADMIN', 'CHAIRMAN', 'SECRETARY', 'MEMBER'),
    false
  );
$$;

CREATE OR REPLACE FUNCTION public.has_permission(perm_code TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    JOIN public.role_permissions rp ON rp.role_id = p.role_id
    JOIN public.permissions perm ON perm.id = rp.permission_id
    WHERE p.id = auth.uid()
      AND p.is_active = true
      AND perm.code = perm_code
  );
$$;

-- Prevent non-SUPER_ADMIN users from escalating their own role_id or reactivating themselves.
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_super_admin() THEN
    IF NEW.role_id IS DISTINCT FROM OLD.role_id THEN
      RAISE EXCEPTION 'Forbidden: cannot modify role_id';
    END IF;
    IF NEW.is_active IS DISTINCT FROM OLD.is_active THEN
      RAISE EXCEPTION 'Forbidden: cannot modify account active status';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_prevent_escalation ON public.profiles;
CREATE TRIGGER trg_profiles_prevent_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_profile_privilege_escalation();

-- Safe public view for representatives (hides private phone/email unless approved public).
CREATE OR REPLACE VIEW public.public_representatives
WITH (security_invoker = true) AS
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

-- ------------------------------------------------------------------------------
-- 2. Enable RLS on ALL 26 public tables
-- ------------------------------------------------------------------------------
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.villages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.representatives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notice_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.development_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- 3. RLS Policies
-- ------------------------------------------------------------------------------

-- ROLES / PERMISSIONS / ROLE_PERMISSIONS
CREATE POLICY "roles_select_authenticated" ON public.roles
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "roles_manage_super_admin" ON public.roles
  FOR ALL TO authenticated USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "permissions_select_staff" ON public.permissions
  FOR SELECT TO authenticated USING (public.is_staff());
CREATE POLICY "permissions_manage_super_admin" ON public.permissions
  FOR ALL TO authenticated USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "role_permissions_select_staff" ON public.role_permissions
  FOR SELECT TO authenticated USING (public.is_staff());
CREATE POLICY "role_permissions_manage_super_admin" ON public.role_permissions
  FOR ALL TO authenticated USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- PROFILES
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT TO authenticated
  USING (
    id = auth.uid()
    OR public.is_super_admin()
    OR public.has_permission('users.view_directory')
  );
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());
CREATE POLICY "profiles_manage_super_admin" ON public.profiles
  FOR ALL TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- WARDS / VILLAGES / INSTITUTIONS
CREATE POLICY "wards_public_read" ON public.wards
  FOR SELECT USING (is_active = true AND deleted_at IS NULL);
CREATE POLICY "wards_manage_authorized" ON public.wards
  FOR ALL TO authenticated
  USING (public.has_permission('wards.manage') OR public.is_super_admin())
  WITH CHECK (public.has_permission('wards.manage') OR public.is_super_admin());

CREATE POLICY "villages_public_read" ON public.villages
  FOR SELECT USING (deleted_at IS NULL);
CREATE POLICY "villages_manage_authorized" ON public.villages
  FOR ALL TO authenticated
  USING (
    public.is_super_admin()
    OR public.has_permission('wards.manage')
    OR (public.has_permission('wards.edit_assigned') AND ward_id = public.current_ward_id())
  )
  WITH CHECK (
    public.is_super_admin()
    OR public.has_permission('wards.manage')
    OR (public.has_permission('wards.edit_assigned') AND ward_id = public.current_ward_id())
  );

CREATE POLICY "institutions_public_read" ON public.institutions
  FOR SELECT USING (deleted_at IS NULL);
CREATE POLICY "institutions_manage_authorized" ON public.institutions
  FOR ALL TO authenticated
  USING (
    public.is_super_admin()
    OR public.has_permission('wards.manage')
    OR (public.has_permission('wards.edit_assigned') AND ward_id = public.current_ward_id())
  )
  WITH CHECK (
    public.is_super_admin()
    OR public.has_permission('wards.manage')
    OR (public.has_permission('wards.edit_assigned') AND ward_id = public.current_ward_id())
  );

-- REPRESENTATIVES (prefer querying public_representatives view for unauthenticated reads)
CREATE POLICY "representatives_public_read" ON public.representatives
  FOR SELECT USING (is_active = true AND deleted_at IS NULL);
CREATE POLICY "representatives_manage_authorized" ON public.representatives
  FOR ALL TO authenticated
  USING (public.is_super_admin() OR public.has_permission('wards.manage'))
  WITH CHECK (public.is_super_admin() OR public.has_permission('wards.manage'));

-- AVAILABILITY (manually updated by authorized personnel)
CREATE POLICY "availability_public_read" ON public.availability
  FOR SELECT USING (true);
CREATE POLICY "availability_update_own_or_any" ON public.availability
  FOR UPDATE TO authenticated
  USING (
    public.is_super_admin()
    OR public.has_permission('availability.update_any')
    OR (
      public.has_permission('availability.update_own')
      AND EXISTS (
        SELECT 1 FROM public.representatives r
        WHERE r.id = availability.representative_id
          AND r.profile_id = auth.uid()
      )
    )
  )
  WITH CHECK (
    public.is_super_admin()
    OR public.has_permission('availability.update_any')
    OR (
      public.has_permission('availability.update_own')
      AND EXISTS (
        SELECT 1 FROM public.representatives r
        WHERE r.id = availability.representative_id
          AND r.profile_id = auth.uid()
      )
    )
  );
CREATE POLICY "availability_insert_authorized" ON public.availability
  FOR INSERT TO authenticated
  WITH CHECK (public.is_super_admin() OR public.has_permission('availability.update_any'));

-- NOTICES & ATTACHMENTS
CREATE POLICY "notices_public_read_published" ON public.notices
  FOR SELECT
  USING (
    status = 'PUBLISHED'
    AND deleted_at IS NULL
    AND (published_at IS NULL OR published_at <= now())
  );
CREATE POLICY "notices_staff_read_all" ON public.notices
  FOR SELECT TO authenticated
  USING (
    deleted_at IS NULL
    AND (
      public.has_permission('notices.read_all')
      OR author_id = auth.uid()
    )
  );
CREATE POLICY "notices_insert_authorized" ON public.notices
  FOR INSERT TO authenticated
  WITH CHECK (
    public.has_permission('notices.create')
    OR (
      public.has_permission('notices.create_ward')
      AND ward_id = public.current_ward_id()
      AND status = 'DRAFT'
    )
  );
CREATE POLICY "notices_update_authorized" ON public.notices
  FOR UPDATE TO authenticated
  USING (
    public.is_super_admin()
    OR public.has_permission('notices.publish')
    OR (public.has_permission('notices.edit') AND author_id = auth.uid())
  )
  WITH CHECK (
    public.is_super_admin()
    OR public.has_permission('notices.publish')
    OR (public.has_permission('notices.edit') AND author_id = auth.uid() AND status IN ('DRAFT', 'PENDING_APPROVAL'))
  );

CREATE POLICY "notice_attachments_public_read" ON public.notice_attachments
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.notices n
      WHERE n.id = notice_attachments.notice_id
        AND (
          (n.status = 'PUBLISHED' AND n.deleted_at IS NULL)
          OR public.has_permission('notices.read_all')
        )
    )
  );
CREATE POLICY "notice_attachments_manage_staff" ON public.notice_attachments
  FOR ALL TO authenticated
  USING (public.has_permission('notices.create') OR public.has_permission('notices.publish') OR public.is_super_admin())
  WITH CHECK (public.has_permission('notices.create') OR public.has_permission('notices.publish') OR public.is_super_admin());

-- SERVICE CATEGORIES & SERVICES
CREATE POLICY "service_categories_public_read" ON public.service_categories
  FOR SELECT USING (is_active = true);
CREATE POLICY "service_categories_manage" ON public.service_categories
  FOR ALL TO authenticated
  USING (public.has_permission('services.manage') OR public.is_super_admin())
  WITH CHECK (public.has_permission('services.manage') OR public.is_super_admin());

CREATE POLICY "services_public_read" ON public.services
  FOR SELECT USING (is_active = true AND deleted_at IS NULL);
CREATE POLICY "services_manage" ON public.services
  FOR ALL TO authenticated
  USING (public.has_permission('services.manage') OR public.is_super_admin())
  WITH CHECK (public.has_permission('services.manage') OR public.is_super_admin());

-- COMPLAINTS (NO public SELECT — guest tracking goes strictly through rate-limited API)
CREATE POLICY "complaints_select_authorized" ON public.complaints
  FOR SELECT TO authenticated
  USING (
    deleted_at IS NULL
    AND (
      citizen_id = auth.uid()
      OR public.is_super_admin()
      OR public.has_permission('complaints.view_all')
      OR (
        public.has_permission('complaints.view_assigned')
        AND (assigned_to = auth.uid() OR assigned_ward_id = public.current_ward_id())
      )
    )
  );
CREATE POLICY "complaints_update_authorized" ON public.complaints
  FOR UPDATE TO authenticated
  USING (
    deleted_at IS NULL
    AND (
      public.is_super_admin()
      OR public.has_permission('complaints.assign')
      OR public.has_permission('complaints.update_all')
      OR (
        public.has_permission('complaints.update_assigned')
        AND (assigned_to = auth.uid() OR assigned_ward_id = public.current_ward_id())
      )
    )
  )
  WITH CHECK (
    public.is_super_admin()
    OR public.has_permission('complaints.assign')
    OR public.has_permission('complaints.update_all')
    OR (
      public.has_permission('complaints.update_assigned')
      AND (assigned_to = auth.uid() OR assigned_ward_id = public.current_ward_id())
    )
  );

CREATE POLICY "complaint_attachments_select_authorized" ON public.complaint_attachments
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.complaints c
      WHERE c.id = complaint_attachments.complaint_id
        AND c.deleted_at IS NULL
        AND (
          c.citizen_id = auth.uid()
          OR public.is_super_admin()
          OR public.has_permission('complaints.view_all')
          OR (
            public.has_permission('complaints.view_assigned')
            AND (c.assigned_to = auth.uid() OR c.assigned_ward_id = public.current_ward_id())
          )
        )
    )
  );

CREATE POLICY "complaint_updates_select_authorized" ON public.complaint_updates
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.complaints c
      WHERE c.id = complaint_updates.complaint_id
        AND c.deleted_at IS NULL
        AND (
          (c.citizen_id = auth.uid() AND complaint_updates.is_public_note = true)
          OR public.is_super_admin()
          OR public.has_permission('complaints.view_all')
          OR (
            public.has_permission('complaints.view_assigned')
            AND (c.assigned_to = auth.uid() OR c.assigned_ward_id = public.current_ward_id())
          )
        )
    )
  );
CREATE POLICY "complaint_updates_insert_authorized" ON public.complaint_updates
  FOR INSERT TO authenticated
  WITH CHECK (
    public.is_super_admin()
    OR public.has_permission('complaints.update_all')
    OR public.has_permission('complaints.update_assigned')
  );

-- APPLICATIONS
CREATE POLICY "applications_select_authorized" ON public.applications
  FOR SELECT TO authenticated
  USING (
    deleted_at IS NULL
    AND (
      citizen_id = auth.uid()
      OR public.is_super_admin()
      OR public.has_permission('applications.view_all')
      OR public.has_permission('applications.manage')
    )
  );
CREATE POLICY "applications_insert_citizen" ON public.applications
  FOR INSERT TO authenticated
  WITH CHECK (citizen_id = auth.uid());
CREATE POLICY "applications_update_authorized" ON public.applications
  FOR UPDATE TO authenticated
  USING (public.is_super_admin() OR public.has_permission('applications.manage'))
  WITH CHECK (public.is_super_admin() OR public.has_permission('applications.manage'));

CREATE POLICY "application_attachments_select_authorized" ON public.application_attachments
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.applications a
      WHERE a.id = application_attachments.application_id
        AND a.deleted_at IS NULL
        AND (
          a.citizen_id = auth.uid()
          OR public.is_super_admin()
          OR public.has_permission('applications.view_all')
          OR public.has_permission('applications.manage')
        )
    )
  );

CREATE POLICY "application_updates_select_authorized" ON public.application_updates
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.applications a
      WHERE a.id = application_updates.application_id
        AND a.deleted_at IS NULL
        AND (
          (a.citizen_id = auth.uid() AND application_updates.is_public_note = true)
          OR public.is_super_admin()
          OR public.has_permission('applications.view_all')
          OR public.has_permission('applications.manage')
        )
    )
  );
CREATE POLICY "application_updates_insert_authorized" ON public.application_updates
  FOR INSERT TO authenticated
  WITH CHECK (public.is_super_admin() OR public.has_permission('applications.manage'));

-- DEVELOPMENT PROJECTS & IMAGES
CREATE POLICY "projects_public_read" ON public.development_projects
  FOR SELECT USING (deleted_at IS NULL);
CREATE POLICY "projects_manage_authorized" ON public.development_projects
  FOR ALL TO authenticated
  USING (public.is_super_admin() OR public.has_permission('projects.manage'))
  WITH CHECK (public.is_super_admin() OR public.has_permission('projects.manage'));

CREATE POLICY "project_images_public_read" ON public.project_images
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.development_projects p
      WHERE p.id = project_images.project_id AND p.deleted_at IS NULL
    )
  );
CREATE POLICY "project_images_manage_authorized" ON public.project_images
  FOR ALL TO authenticated
  USING (public.is_super_admin() OR public.has_permission('projects.manage'))
  WITH CHECK (public.is_super_admin() OR public.has_permission('projects.manage'));

-- EMERGENCY CONTACTS (public reads ONLY verified & public entries)
CREATE POLICY "emergency_contacts_public_read" ON public.emergency_contacts
  FOR SELECT USING (is_public = true AND is_verified = true);
CREATE POLICY "emergency_contacts_staff_read" ON public.emergency_contacts
  FOR SELECT TO authenticated
  USING (public.is_super_admin() OR public.has_permission('contacts.manage'));
CREATE POLICY "emergency_contacts_manage" ON public.emergency_contacts
  FOR ALL TO authenticated
  USING (public.is_super_admin() OR public.has_permission('contacts.manage'))
  WITH CHECK (public.is_super_admin() OR public.has_permission('contacts.manage'));

-- NOTIFICATIONS
CREATE POLICY "notifications_select_own" ON public.notifications
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "notifications_update_own" ON public.notifications
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- DEVICE TOKENS (Future Android push readiness)
CREATE POLICY "device_tokens_manage_own" ON public.device_tokens
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- AUDIT LOGS (Immutable: SELECT only for authorized; INSERT via server service role)
CREATE POLICY "audit_logs_select_authorized" ON public.audit_logs
  FOR SELECT TO authenticated
  USING (public.is_super_admin() OR public.has_permission('audit.view'));

-- SYSTEM SETTINGS
CREATE POLICY "system_settings_public_read" ON public.system_settings
  FOR SELECT USING (is_public = true);
CREATE POLICY "system_settings_manage_super_admin" ON public.system_settings
  FOR ALL TO authenticated
  USING (public.is_super_admin() OR public.has_permission('settings.manage'))
  WITH CHECK (public.is_super_admin() OR public.has_permission('settings.manage'));

-- ------------------------------------------------------------------------------
-- 4. Supabase Storage Buckets & Policies
-- ------------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('public-notices', 'public-notices', true, 5242880, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('public-media', 'public-media', true, 3145728, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('private-complaints', 'private-complaints', false, 3145728, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('private-applications', 'private-applications', false, 5242880, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

-- Public buckets allow anyone to read; only authorized staff can write.
CREATE POLICY "storage_public_read" ON storage.objects
  FOR SELECT USING (bucket_id IN ('public-notices', 'public-media'));

CREATE POLICY "storage_public_notices_write" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'public-notices'
    AND (public.has_permission('notices.create') OR public.has_permission('notices.publish') OR public.is_super_admin())
  );

CREATE POLICY "storage_public_media_write" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'public-media'
    AND (public.has_permission('projects.manage') OR public.has_permission('wards.manage') OR public.is_super_admin())
  );

-- Private buckets are accessed only via server-issued short-lived signed URLs.
CREATE POLICY "storage_private_staff_read" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    (bucket_id = 'private-complaints' AND (public.is_super_admin() OR public.has_permission('complaints.view_all')))
    OR (bucket_id = 'private-applications' AND (public.is_super_admin() OR public.has_permission('applications.manage')))
  );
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
-- ==============================================================================
-- Seed Data for Smart Kaizuri – Digital Union Parishad
-- IMPORTANT: All sample fees, processing times, names, contacts, and ward
-- details are clearly flagged as PLACEHOLDER data until officially verified.
-- ==============================================================================

-- 1. Roles
INSERT INTO public.roles (code, name_bn, name_en, description_bn) VALUES
  ('SUPER_ADMIN', 'সিস্টেম অ্যাডমিন', 'Super Admin', 'সম্পূর্ণ সিস্টেম, ব্যবহারকারী ও সেটিংস ব্যবস্থাপনা'),
  ('CHAIRMAN', 'চেয়ারম্যান', 'Chairman', 'নোটিশ অনুমোদন, অভিযোগ বণ্টন, উন্নয়ন তদারকি ও উপস্থিতি'),
  ('SECRETARY', 'সচিব', 'Secretary', 'সেবা তথ্য, আবেদন, অফিস নোটিশ ও প্রশাসনিক রেকর্ড ব্যবস্থাপনা'),
  ('MEMBER', 'ইউপি সদস্য', 'Member', 'নিজ ওয়ার্ডের তথ্য, নির্ধারিত অভিযোগ নিষ্পত্তি ও উপস্থিতি'),
  ('CITIZEN', 'নাগরিক', 'Citizen', 'অভিযোগ জমা ও ট্র্যাকিং, আবেদন এবং ব্যক্তিগত প্রোফাইল ব্যবস্থাপনা')
ON CONFLICT (code) DO NOTHING;

-- 2. Permissions
INSERT INTO public.permissions (code, module, name_bn, description_en) VALUES
  ('dashboard.view', 'dashboard', 'ড্যাশবোর্ড দেখা', 'View role-appropriate admin dashboard'),
  ('notices.read_all', 'notices', 'সকল নোটিশ দেখা', 'View draft/pending/archived notices'),
  ('notices.create', 'notices', 'নোটিশ তৈরি করা', 'Create union-wide notice drafts'),
  ('notices.create_ward', 'notices', 'ওয়ার্ড নোটিশ তৈরি', 'Create ward-level draft notices'),
  ('notices.edit', 'notices', 'নোটিশ সম্পাদনা', 'Edit own draft notices'),
  ('notices.publish', 'notices', 'নোটিশ প্রকাশ/অনুমোদন', 'Publish, approve, and archive notices'),
  ('availability.update_own', 'availability', 'নিজের উপস্থিতি হালনাগাদ', 'Update own manual availability status'),
  ('availability.update_any', 'availability', 'সবার উপস্থিতি হালনাগাদ', 'Update availability status for any representative'),
  ('services.manage', 'services', 'সেবা তথ্য ব্যবস্থাপনা', 'Create/update citizen services and verified fees'),
  ('complaints.view_all', 'complaints', 'সকল অভিযোগ দেখা', 'View all complaints'),
  ('complaints.view_assigned', 'complaints', 'নির্ধারিত অভিযোগ দেখা', 'View assigned/ward complaints'),
  ('complaints.assign', 'complaints', 'অভিযোগ দায়িত্ব বণ্টন', 'Assign complaints to members or secretary'),
  ('complaints.update_all', 'complaints', 'সকল অভিযোগ হালনাগাদ', 'Update status/notes on any complaint'),
  ('complaints.update_assigned', 'complaints', 'নির্ধারিত অভিযোগ হালনাগাদ', 'Update status/notes on assigned complaints'),
  ('applications.view_all', 'applications', 'সকল আবেদন দেখা', 'Monitor all citizen applications'),
  ('applications.manage', 'applications', 'আবেদন প্রক্রিয়াকরণ', 'Review and update citizen applications'),
  ('wards.manage', 'wards', 'সকল ওয়ার্ড ব্যবস্থাপনা', 'Manage all 9 wards, villages, and representatives'),
  ('wards.edit_assigned', 'wards', 'নিজ ওয়ার্ড হালনাগাদ', 'Update assigned ward villages/institutions'),
  ('projects.manage', 'projects', 'উন্নয়ন প্রকল্প ব্যবস্থাপনা', 'Create/update development projects'),
  ('contacts.manage', 'contacts', 'জরুরি যোগাযোগ ব্যবস্থাপনা', 'Manage verified emergency contacts'),
  ('users.view_directory', 'users', 'ব্যবহারকারী তালিকা দেখা', 'View staff directory for assignments'),
  ('users.manage', 'users', 'ব্যবহারকারী ও রোল ব্যবস্থাপনা', 'Manage user accounts and roles'),
  ('audit.view', 'audit', 'অডিট লগ দেখা', 'Read immutable audit logs'),
  ('settings.manage', 'settings', 'সিস্টেম সেটিংস ব্যবস্থাপনা', 'Manage platform configuration')
ON CONFLICT (code) DO NOTHING;

-- 3. Role-Permission Mapping
-- SUPER_ADMIN: all permissions
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r CROSS JOIN public.permissions p
WHERE r.code = 'SUPER_ADMIN'
ON CONFLICT DO NOTHING;

-- CHAIRMAN
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p
  ON p.code IN (
    'dashboard.view', 'notices.read_all', 'notices.create', 'notices.edit', 'notices.publish',
    'availability.update_own', 'availability.update_any',
    'complaints.view_all', 'complaints.assign', 'complaints.update_all',
    'applications.view_all', 'wards.manage', 'projects.manage', 'contacts.manage',
    'users.view_directory'
  )
WHERE r.code = 'CHAIRMAN'
ON CONFLICT DO NOTHING;

-- SECRETARY (Note: revoke 'notices.publish' if Chairman-only approval is desired)
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p
  ON p.code IN (
    'dashboard.view', 'notices.read_all', 'notices.create', 'notices.edit', 'notices.publish',
    'availability.update_own', 'availability.update_any',
    'services.manage', 'complaints.view_all', 'complaints.update_all',
    'applications.view_all', 'applications.manage', 'wards.manage', 'contacts.manage',
    'users.view_directory'
  )
WHERE r.code = 'SECRETARY'
ON CONFLICT DO NOTHING;

-- MEMBER
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p
  ON p.code IN (
    'dashboard.view', 'notices.create_ward', 'availability.update_own',
    'complaints.view_assigned', 'complaints.update_assigned', 'wards.edit_assigned'
  )
WHERE r.code = 'MEMBER'
ON CONFLICT DO NOTHING;

-- 4. Nine Wards of Kaizuri Union Parishad
INSERT INTO public.wards (ward_number, name_bn, name_en, boundary_note_bn) VALUES
  (1, 'ওয়ার্ড নং ১', 'Ward 1', 'যাচাইকৃত সীমানার তথ্য শীঘ্রই যুক্ত করা হবে।'),
  (2, 'ওয়ার্ড নং ২', 'Ward 2', 'যাচাইকৃত সীমানার তথ্য শীঘ্রই যুক্ত করা হবে।'),
  (3, 'ওয়ার্ড নং ৩', 'Ward 3', 'যাচাইকৃত সীমানার তথ্য শীঘ্রই যুক্ত করা হবে।'),
  (4, 'ওয়ার্ড নং ৪', 'Ward 4', 'যাচাইকৃত সীমানার তথ্য শীঘ্রই যুক্ত করা হবে।'),
  (5, 'ওয়ার্ড নং ৫', 'Ward 5', 'যাচাইকৃত সীমানার তথ্য শীঘ্রই যুক্ত করা হবে।'),
  (6, 'ওয়ার্ড নং ৬', 'Ward 6', 'যাচাইকৃত সীমানার তথ্য শীঘ্রই যুক্ত করা হবে।'),
  (7, 'ওয়ার্ড নং ৭', 'Ward 7', 'যাচাইকৃত সীমানার তথ্য শীঘ্রই যুক্ত করা হবে।'),
  (8, 'ওয়ার্ড নং ৮', 'Ward 8', 'যাচাইকৃত সীমানার তথ্য শীঘ্রই যুক্ত করা হবে।'),
  (9, 'ওয়ার্ড নং ৯', 'Ward 9', 'যাচাইকৃত সীমানার তথ্য শীঘ্রই যুক্ত করা হবে।')
ON CONFLICT (ward_number) DO NOTHING;

-- 5. Service Categories & 8 Core Citizen Services (Placeholder Fees / Times)
INSERT INTO public.service_categories (slug, name_bn, name_en, icon_name, display_order) VALUES
  ('civil-registration', 'নিবন্ধন সংক্রান্ত সেবা', 'Registration Services', 'FileCheck2', 1),
  ('certificates', 'সনদ ও প্রত্যয়নপত্র', 'Certificates & Attestations', 'Award', 2),
  ('trade-licensing', 'ব্যবসা ও লাইসেন্স', 'Trade & Licensing', 'Briefcase', 3),
  ('other-services', 'অন্যান্য সেবা', 'Other Services', 'HelpCircle', 4)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.services (
  category_id, slug, name_bn, name_en, short_desc_bn, description_bn, eligibility_bn,
  required_docs_bn, official_fee_bdt, fee_note_bn, fee_is_verified,
  processing_time_bn, processing_is_verified, application_procedure_bn,
  responsible_office_bn, supports_online_application, is_placeholder, display_order
)
VALUES
  (
    (SELECT id FROM public.service_categories WHERE slug = 'civil-registration'),
    'birth-registration',
    'জন্ম নিবন্ধন সংক্রান্ত সেবা',
    'Birth Registration Services',
    'নতুন জন্ম নিবন্ধন ও তথ্য সংশোধনের প্রয়োজনীয় নির্দেশিকা',
    'জন্ম ও মৃত্যু নিবন্ধন আইন অনুযায়ী ইউনিয়ন পরিষদে প্রয়োজনীয় কাগজপত্র জমা দিয়ে আবেদন প্রক্রিয়ায় সহায়তা নেওয়া যায়। এই পোর্টালে সরাসরি সরকারি সনদ ইস্যু করা হয় না।',
    'কৈজুরী ইউনিয়নের স্থায়ী বাসিন্দা অথবা এই ইউনিয়নে জন্মগ্রহণকারী ব্যক্তি।',
    '["শিশুর টিকা কার্ড বা হাসপাতালের ছাড়পত্র (প্রযোজ্য ক্ষেত্রে)", "পিতা ও মাতার জাতীয় পরিচয়পত্র / জন্ম নিবন্ধন সনদ", "বয়স প্রমাণের প্রয়োজনীয় কাগজ (বড়দের ক্ষেত্রে)"]'::jsonb,
    NULL,
    'সরকারি নির্ধারিত ফি — ইউনিয়ন পরিষদ অফিস থেকে যাচাই করে যুক্ত করা হবে।',
    false,
    'যাচাইয়ের অপেক্ষায়',
    false,
    'প্রয়োজনীয় কাগজপত্র নিয়ে ইউনিয়ন পরিষদ কার্যালয়ে সচিবের কক্ষে যোগাযোগ করুন।',
    'কৈজুরী ইউনিয়ন পরিষদ কার্যালয়',
    false, true, 1
  ),
  (
    (SELECT id FROM public.service_categories WHERE slug = 'civil-registration'),
    'death-registration',
    'মৃত্যু নিবন্ধন সংক্রান্ত সেবা',
    'Death Registration Services',
    'মৃত্যু নিবন্ধনের নিয়ম ও প্রয়োজনীয় কাগজপত্র',
    'মৃত্যু নিবন্ধনের জন্য প্রয়োজনীয় তথ্য ও কাগজপত্রের নির্দেশিকা। চূড়ান্ত নিবন্ধন সরকারি নিয়ম অনুযায়ী কার্যালয়ে সম্পন্ন হয়।',
    'কৈজুরী ইউনিয়নের বাসিন্দার মৃত্যু সংক্রান্ত তথ্য প্রদানকারী পরিবারের সদস্য।',
    '["মৃত ব্যক্তির জাতীয় পরিচয়পত্র বা জন্ম নিবন্ধন (থাকলে)", "হাসপাতাল/ডাক্তারের প্রত্যয়নপত্র (প্রযোজ্য ক্ষেত্রে)", "আবেদনকারীর পরিচয়পত্র"]'::jsonb,
    NULL,
    'সরকারি নির্ধারিত ফি — যাচাইয়ের অপেক্ষায়।',
    false,
    'যাচাইয়ের অপেক্ষায়',
    false,
    'প্রয়োজনীয় কাগজপত্রসহ ইউনিয়ন পরিষদ কার্যালয়ে যোগাযোগ করুন।',
    'কৈজুরী ইউনিয়ন পরিষদ কার্যালয়',
    false, true, 2
  ),
  (
    (SELECT id FROM public.service_categories WHERE slug = 'certificates'),
    'citizenship-certificate',
    'নাগরিকত্ব সনদ',
    'Citizenship Certificate',
    'স্থায়ী নাগরিকত্ব প্রমাণের সনদের নির্দেশিকা',
    'ইউনিয়নের স্থায়ী বাসিন্দাদের জন্য নাগরিকত্ব সনদ সংগ্রহের নিয়ম ও প্রয়োজনীয় কাগজপত্র।',
    'কৈজুরী ইউনিয়নের স্থায়ী বাসিন্দা।',
    '["জাতীয় পরিচয়পত্র বা জন্ম নিবন্ধন সনদের কপি", "সংশ্লিষ্ট ওয়ার্ড সদস্যের সুপারিশ (প্রয়োজনে)", "পাসপোর্ট সাইজের ছবি (প্রয়োজনে)"]'::jsonb,
    NULL,
    'নির্ধারিত ফি — কার্যালয়ের অনুমোদন সাপেক্ষে হালনাগাদ হবে।',
    false,
    'যাচাইয়ের অপেক্ষায়',
    false,
    'সংশ্লিষ্ট কাগজপত্র নিয়ে ইউনিয়ন পরিষদ কার্যালয়ে আবেদন করুন।',
    'কৈজুরী ইউনিয়ন পরিষদ কার্যালয়',
    false, true, 3
  ),
  (
    (SELECT id FROM public.service_categories WHERE slug = 'certificates'),
    'heirship-certificate',
    'ওয়ারিশ সনদ',
    'Heirship (Warish) Certificate',
    'উত্তরাধিকারী / ওয়ারিশ সনদ পাওয়ার নির্দেশিকা',
    'মৃত ব্যক্তির বৈধ উত্তরাধিকারী নির্ধারণের জন্য ওয়ারিশ সনদের আবেদন প্রক্রিয়া ও প্রয়োজনীয় নথিপত্র।',
    'মৃত ব্যক্তির বৈধ উত্তরাধিকারীগণ।',
    '["মৃত ব্যক্তির মৃত্যু নিবন্ধন সনদ", "মৃত ব্যক্তি ও সকল ওয়ারিশের পরিচয়পত্র / জন্ম নিবন্ধন", "সংশ্লিষ্ট ওয়ার্ড সদস্যের যাচাইকৃত প্রত্যয়ন"]'::jsonb,
    NULL,
    'নির্ধারিত ফি — কার্যালয়ের অনুমোদন সাপেক্ষে হালনাগাদ হবে।',
    false,
    'যাচাইয়ের অপেক্ষায়',
    false,
    'সকল ওয়ারিশের সঠিক তথ্যসহ কার্যালয়ে জমা দিয়ে যাচাই শেষে গ্রহণ করুন।',
    'কৈজুরী ইউনিয়ন পরিষদ কার্যালয়',
    false, true, 4
  ),
  (
    (SELECT id FROM public.service_categories WHERE slug = 'certificates'),
    'character-certificate',
    'চারিত্রিক সনদ',
    'Character Certificate',
    'চারিত্রিক সনদের প্রয়োজনীয় কাগজপত্র ও নিয়ম',
    'শিক্ষা বা কর্মসংস্থানসহ বিভিন্ন প্রয়োজনে চারিত্রিক সনদ সংগ্রহের তথ্য।',
    'কৈজুরী ইউনিয়নের বাসিন্দা।',
    '["জাতীয় পরিচয়পত্র বা জন্ম নিবন্ধন সনদের কপি", "সংশ্লিষ্ট ওয়ার্ড সদস্যের প্রত্যয়ন (প্রযোজ্য ক্ষেত্রে)"]'::jsonb,
    NULL,
    'নির্ধারিত ফি — যাচাইয়ের অপেক্ষায়।',
    false,
    'যাচাইয়ের অপেক্ষায়',
    false,
    'প্রয়োজনীয় কাগজপত্রসহ ইউনিয়ন পরিষদ কার্যালয়ে যোগাযোগ করুন।',
    'কৈজুরী ইউনিয়ন পরিষদ কার্যালয়',
    false, true, 5
  ),
  (
    (SELECT id FROM public.service_categories WHERE slug = 'trade-licensing'),
    'trade-license',
    'ট্রেড লাইসেন্স',
    'Trade License',
    'নতুন ট্রেড লাইসেন্স ও নবায়ন সংক্রান্ত তথ্য',
    'কৈজুরী ইউনিয়নের মধ্যে বৈধ ব্যবসা পরিচালনার জন্য ট্রেড লাইসেন্স আবেদন ও নবায়নের নির্দেশিকা।',
    'ইউনিয়নের আওতাভুক্ত ব্যবসাপ্রতিষ্ঠানের স্বত্বাধিকারী।',
    '["আবেদনকারীর জাতীয় পরিচয়পত্র", "দোকান বা ব্যবসার ভাড়ার চুক্তিপত্র / মালিকানার কাগজ", "হোল্ডিং ট্যাক্স পরিশোধের রশিদ (প্রযোজ্য ক্ষেত্রে)"]'::jsonb,
    NULL,
    'ব্যবসার ধরন অনুযায়ী নির্ধারিত সরকারি ফি — যাচাইয়ের অপেক্ষায়।',
    false,
    'যাচাইয়ের অপেক্ষায়',
    false,
    'ব্যবসার তথ্য ও প্রয়োজনীয় নথিপত্র নিয়ে সচিবের দপ্তরে যোগাযোগ করুন।',
    'কৈজুরী ইউনিয়ন পরিষদ কার্যালয়',
    false, true, 6
  ),
  (
    (SELECT id FROM public.service_categories WHERE slug = 'certificates'),
    'attestation-certificate',
    'প্রত্যয়নপত্র',
    'General Attestation',
    'সাধারণ প্রত্যয়নপত্র সংগ্রহের নির্দেশিকা',
    'বিভিন্ন প্রশাসনিক কাজে প্রয়োজনীয় সাধারণ প্রত্যয়নপত্র সংগ্রহের তথ্য।',
    'কৈজুরী ইউনিয়নের বাসিন্দা।',
    '["আবেদনকারীর পরিচয়পত্র বা জন্ম নিবন্ধন", "সংশ্লিষ্ট বিষয়ের সহায়ক কাগজপত্র"]'::jsonb,
    NULL,
    'নির্ধারিত ফি — যাচাইয়ের অপেক্ষায়।',
    false,
    'যাচাইয়ের অপেক্ষায়',
    false,
    'প্রয়োজনীয় কাগজপত্র নিয়ে ইউনিয়ন পরিষদ কার্যালয়ে যোগাযোগ করুন।',
    'কৈজুরী ইউনিয়ন পরিষদ কার্যালয়',
    false, true, 7
  ),
  (
    (SELECT id FROM public.service_categories WHERE slug = 'other-services'),
    'other-up-services',
    'অন্যান্য অনুমোদিত ইউনিয়ন পরিষদ সেবা',
    'Other Approved UP Services',
    'পারিবারিক সনদ, অবিবাহিত সনদ ও অন্যান্য নাগরিক সেবা',
    'ইউনিয়ন পরিষদ কর্তৃক প্রদত্ত অন্যান্য অনুমোদিত সেবা ও পরামর্শের তথ্য।',
    'কৈজুরী ইউনিয়নের সকল নাগরিক।',
    '["সেবার ধরন অনুযায়ী প্রয়োজনীয় পরিচয়পত্র ও সহায়ক কাগজপত্র"]'::jsonb,
    NULL,
    'যাচাইয়ের অপেক্ষায়।',
    false,
    'যাচাইয়ের অপেক্ষায়',
    false,
    'বিস্তারিত জানতে সরাসরি ইউনিয়ন পরিষদ কার্যালয়ে যোগাযোগ করুন।',
    'কৈজুরী ইউনিয়ন পরিষদ কার্যালয়',
    false, true, 8
  )
ON CONFLICT (slug) DO NOTHING;

-- 6. Public System Settings
INSERT INTO public.system_settings (key, value, category, is_public, description_bn) VALUES
  ('union_identity', '{"name_bn":"কৈজুরী ইউনিয়ন পরিষদ","name_en":"Kaizuri Union Parishad","upazila_bn":"শাহজাদপুর","district_bn":"সিরাজগঞ্জ","tagline_bn":"আপনার ইউনিয়ন, আপনার সেবা, এখন হাতের মুঠোয়।"}'::jsonb, 'identity', true, 'ইউনিয়ন পরিষদের মূল পরিচয়'),
  ('notice_policy', '{"secretary_can_publish":true}'::jsonb, 'workflow', false, 'সচিব সরাসরি নোটিশ প্রকাশ করতে পারবেন কিনা')
ON CONFLICT (key) DO NOTHING;

-- 7. Placeholder Representative Slots (Clearly Marked, idempotent)
INSERT INTO public.representatives (ward_id, role_type, name_bn, designation_bn, phone_is_public, display_order, is_placeholder)
SELECT NULL, 'CHAIRMAN', 'চেয়ারম্যান (তথ্য যাচাইয়ের অপেক্ষায়)', 'চেয়ারম্যান, কৈজুরী ইউনিয়ন পরিষদ', false, 1, true
WHERE NOT EXISTS (
  SELECT 1 FROM public.representatives WHERE role_type = 'CHAIRMAN' AND deleted_at IS NULL
);

INSERT INTO public.representatives (ward_id, role_type, name_bn, designation_bn, phone_is_public, display_order, is_placeholder)
SELECT NULL, 'SECRETARY', 'সচিব (তথ্য যাচাইয়ের অপেক্ষায়)', 'সচিব, কৈজুরী ইউনিয়ন পরিষদ', false, 2, true
WHERE NOT EXISTS (
  SELECT 1 FROM public.representatives WHERE role_type = 'SECRETARY' AND deleted_at IS NULL
);

INSERT INTO public.availability (representative_id, status, status_note_bn)
SELECT id, 'OFFICE_CLOSED', 'এখনো হালনাগাদ করা হয়নি — নমুনা তথ্য।'
FROM public.representatives
ON CONFLICT (representative_id) DO NOTHING;

-- 8. Official Bangladesh National Emergency Services (Verified Public Numbers, idempotent)
INSERT INTO public.emergency_contacts (category, title_bn, title_en, phone, note_bn, is_verified, is_public, display_order)
SELECT v.category, v.title_bn, v.title_en, v.phone, v.note_bn, true, true, v.display_order
FROM (VALUES
  ('POLICE', 'জাতীয় জরুরি সেবা (পুলিশ, ফায়ার সার্ভিস, অ্যাম্বুলেন্স)', 'National Emergency Service', '999', '২৪ ঘণ্টা টোল-ফ্রি জাতীয় জরুরি সহায়তা', 1),
  ('DISASTER', 'সরকারি তথ্য ও সেবা (বাংলাদেশ)', 'Government Info & Service', '333', 'সরকারি সেবা ও তথ্য জানতে কল করুন', 2),
  ('OTHER', 'নারী ও শিশু নির্যাতন প্রতিরোধ হেল্পলাইন', 'Women & Children Helpline', '109', '২৪ ঘণ্টা টোল-ফ্রি সহায়তা', 3)
) AS v(category, title_bn, title_en, phone, note_bn, display_order)
WHERE NOT EXISTS (
  SELECT 1 FROM public.emergency_contacts ec WHERE ec.phone = v.phone
);
