import { z } from "zod";

export const noticeCreateSchema = z.object({
  title_bn: z.string().trim().min(3, "নোটিশের শিরোনাম লিখুন।").max(220),
  title_en: z.string().trim().max(220).nullable().optional(),
  summary_bn: z.string().trim().max(500).nullable().optional(),
  body_bn: z.string().trim().min(5, "নোটিশের বিস্তারিত বিবরণ লিখুন।").max(10000),
  body_en: z.string().trim().max(10000).nullable().optional(),
  category: z.enum([
    "GENERAL",
    "URGENT",
    "SERVICE",
    "DEVELOPMENT",
    "MEETING",
    "TENDER",
    "PUBLIC_HEALTH",
    "OTHER",
  ]),
  status: z
    .enum(["DRAFT", "PENDING_APPROVAL", "PUBLISHED", "ARCHIVED"])
    .default("DRAFT"),
  is_important: z.boolean().default(false),
  ward_id: z.string().uuid().nullable().optional(),
  expires_at: z.string().datetime().nullable().optional(),
});

export const noticeUpdateSchema = noticeCreateSchema.partial();

export const availabilityUpdateSchema = z.object({
  representative_id: z.string().uuid("সঠিক প্রতিনিধি নির্বাচন করুন।"),
  status: z.enum([
    "PRESENT",
    "ABSENT",
    "OUT_OF_OFFICE",
    "ON_LEAVE",
    "OFFICE_CLOSED",
  ]),
  status_note_bn: z.string().trim().max(300).nullable().optional(),
  expected_return_at: z.string().datetime().nullable().optional(),
});

export const complaintCreateSchema = z.object({
  complainant_name: z
    .string()
    .trim()
    .min(2, "অনুগ্রহ করে আপনার নাম লিখুন।")
    .max(120),
  complainant_phone: z
    .string()
    .trim()
    .regex(
      /^(?:\+88)?01[3-9]\d{8}$/,
      "অনুগ্রহ করে সঠিক ১১ সংখ্যার মোবাইল নম্বর লিখুন (যেমন: 017XXXXXXXX)।"
    ),
  title: z
    .string()
    .trim()
    .min(4, "অভিযোগের সংক্ষিপ্ত শিরোনাম লিখুন।")
    .max(180),
  category: z.enum([
    "ROAD",
    "DRAINAGE",
    "WATER",
    "PUBLIC_FACILITY",
    "SERVICE_DELAY",
    "OTHER",
  ]),
  description: z
    .string()
    .trim()
    .min(10, "সমস্যার বিবরণ অন্তত ১০ অক্ষরে লিখুন।")
    .max(3000),
  ward_id: z.string().uuid("অনুগ্রহ করে আপনার ওয়ার্ড নির্বাচন করুন।"),
  location_description: z
    .string()
    .trim()
    .min(3, "এলাকা বা স্থানের নাম লিখুন।")
    .max(250),
});

export const complaintTrackSchema = z.object({
  tracking_number: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^KJ-\d{4}-[A-Z0-9]{6}$/,
      "সঠিক অভিযোগ নম্বর লিখুন (যেমন: KJ-2026-AB12CD)।"
    ),
  phone_last4: z
    .string()
    .trim()
    .regex(/^\d{4}$/, "মোবাইল নম্বরের শেষ ৪টি সংখ্যা লিখুন।"),
});

export const complaintAdminUpdateSchema = z.object({
  status: z
    .enum([
      "SUBMITTED",
      "UNDER_REVIEW",
      "ASSIGNED",
      "IN_PROGRESS",
      "RESOLVED",
      "REJECTED",
    ])
    .optional(),
  priority: z.enum(["LOW", "NORMAL", "HIGH"]).optional(),
  assigned_to: z.string().uuid().nullable().optional(),
  assigned_ward_id: z.string().uuid().nullable().optional(),
  note_bn: z.string().trim().min(2, "মন্তব্য লিখুন।").max(1000).optional(),
  is_public_note: z.boolean().default(true),
  rejected_reason_bn: z.string().trim().max(500).nullable().optional(),
});

export const applicationCreateSchema = z.object({
  service_id: z.string().uuid("সেবা নির্বাচন করুন।"),
  ward_id: z.string().uuid("ওয়ার্ড নির্বাচন করুন।"),
  applicant_name: z.string().trim().min(2, "আবেদনকারীর নাম লিখুন।").max(120),
  applicant_phone: z
    .string()
    .trim()
    .regex(/^(?:\+88)?01[3-9]\d{8}$/, "সঠিক ১১ সংখ্যার মোবাইল নম্বর লিখুন।"),
  form_data: z.record(z.string(), z.unknown()).default({}),
});

export const applicationAdminUpdateSchema = z.object({
  status: z.enum([
    "SUBMITTED",
    "UNDER_REVIEW",
    "DOCUMENTS_NEEDED",
    "APPROVED",
    "READY_FOR_COLLECTION",
    "REJECTED",
    "CANCELLED",
  ]),
  fee_status: z.enum(["NOT_APPLICABLE", "UNPAID", "VERIFIED"]).optional(),
  note_bn: z.string().trim().min(2, "আপডেট মন্তব্য লিখুন।").max(1000),
  is_public_note: z.boolean().default(true),
});

export const serviceUpdateSchema = z.object({
  name_bn: z.string().trim().min(2).max(200).optional(),
  short_desc_bn: z.string().trim().max(300).nullable().optional(),
  description_bn: z.string().trim().min(5).max(5000).optional(),
  eligibility_bn: z.string().trim().max(2000).nullable().optional(),
  required_docs_bn: z.array(z.string().trim().min(1).max(300)).optional(),
  official_fee_bdt: z.number().nonnegative().nullable().optional(),
  fee_note_bn: z.string().trim().max(500).nullable().optional(),
  fee_is_verified: z.boolean().optional(),
  processing_time_bn: z.string().trim().max(200).nullable().optional(),
  processing_is_verified: z.boolean().optional(),
  application_procedure_bn: z.string().trim().max(3000).nullable().optional(),
  responsible_office_bn: z.string().trim().max(250).nullable().optional(),
  contact_info_bn: z.string().trim().max(250).nullable().optional(),
  supports_online_application: z.boolean().optional(),
  is_placeholder: z.boolean().optional(),
  is_active: z.boolean().optional(),
});

export const projectCreateSchema = z.object({
  title_bn: z.string().trim().min(3, "প্রকল্পের নাম লিখুন।").max(220),
  title_en: z.string().trim().max(220).nullable().optional(),
  category: z.enum([
    "ROAD",
    "CULVERT_BRIDGE",
    "DRAINAGE",
    "WATER_SANITATION",
    "EDUCATION",
    "HEALTH",
    "AGRICULTURE",
    "ELECTRICITY",
    "OTHER",
  ]),
  ward_id: z.string().uuid().nullable().optional(),
  description_bn: z.string().trim().min(5).max(5000),
  budget_bdt: z.number().nonnegative().nullable().optional(),
  budget_is_verified: z.boolean().default(false),
  budget_approved_for_public: z.boolean().default(false),
  funding_source_bn: z.string().trim().max(200).nullable().optional(),
  status: z.enum(["PLANNED", "ONGOING", "COMPLETED", "SUSPENDED"]).default("PLANNED"),
  progress_percent: z.number().int().min(0).max(100).default(0),
  start_date: z.string().date().nullable().optional(),
  expected_completion_date: z.string().date().nullable().optional(),
  is_placeholder: z.boolean().default(false),
});

export const projectUpdateSchema = projectCreateSchema.partial();

export const contactCreateSchema = z.object({
  category: z.enum([
    "UP_OFFICE",
    "CHAIRMAN",
    "SECRETARY",
    "POLICE",
    "FIRE",
    "AMBULANCE",
    "HOSPITAL",
    "DISASTER",
    "ELECTRICITY",
    "OTHER",
  ]),
  title_bn: z.string().trim().min(2).max(180),
  title_en: z.string().trim().max(180).nullable().optional(),
  phone: z.string().trim().min(3).max(30),
  alternate_phone: z.string().trim().max(30).nullable().optional(),
  note_bn: z.string().trim().max(300).nullable().optional(),
  is_verified: z.boolean().default(false),
  is_public: z.boolean().default(true),
  display_order: z.number().int().min(0).max(999).default(100),
});

export const wardUpdateSchema = z.object({
  name_bn: z.string().trim().min(2).max(120).optional(),
  boundary_note_bn: z.string().trim().max(1000).nullable().optional(),
});

export const settingUpdateSchema = z.object({
  key: z.string().trim().min(2).max(100),
  value: z.record(z.string(), z.unknown()),
  is_public: z.boolean().optional(),
  description_bn: z.string().trim().max(300).optional(),
});

export const userRoleUpdateSchema = z.object({
  user_id: z.string().uuid(),
  role_code: z.enum(["SUPER_ADMIN", "CHAIRMAN", "SECRETARY", "MEMBER", "CITIZEN"]),
  ward_id: z.string().uuid().nullable().optional(),
  designation_bn: z.string().trim().max(120).nullable().optional(),
  is_active: z.boolean().optional(),
});
