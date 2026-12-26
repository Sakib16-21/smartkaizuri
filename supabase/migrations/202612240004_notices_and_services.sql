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
