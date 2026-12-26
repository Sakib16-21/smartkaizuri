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
