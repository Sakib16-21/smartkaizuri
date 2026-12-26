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
