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
