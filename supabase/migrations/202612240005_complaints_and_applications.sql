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
