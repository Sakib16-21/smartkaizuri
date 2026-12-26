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
