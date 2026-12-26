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
