-- ==============================================================================
-- Seed Data for Smart Kaijuri – Digital Union Parishad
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

-- 4. Nine Wards of Kaijuri Union Parishad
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
  ('union_identity', '{"name_bn":"কৈজুরী ইউনিয়ন পরিষদ","name_en":"Kaijuri Union Parishad","upazila_bn":"শাহজাদপুর","district_bn":"সিরাজগঞ্জ","tagline_bn":"আপনার ইউনিয়ন, আপনার সেবা, এখন হাতের মুঠোয়।"}'::jsonb, 'identity', true, 'ইউনিয়ন পরিষদের মূল পরিচয়'),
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
