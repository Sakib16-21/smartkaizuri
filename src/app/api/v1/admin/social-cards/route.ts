import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import { getAuditMeta, verifyCsrfOrigin } from "@/lib/api/security";
import {
  checkStaffMfaIfRequired,
  getRequestAuth,
  requireRole,
} from "@/lib/auth/session";
import { SOCIAL_CARD_CODES } from "@/lib/constants/social-cards";
import { writeAuditLog } from "@/server/services/audit.service";

const createBeneficiarySchema = z.object({
  card_type: z.enum(SOCIAL_CARD_CODES as unknown as [string, ...string[]]),
  ward_id: z.string().uuid("ওয়ার্ড নির্বাচন করুন।"),
  beneficiary_name_bn: z
    .string()
    .trim()
    .min(2, "উপকারভোগীর নাম লিখুন।")
    .max(160),
  guardian_name_bn: z.string().trim().max(160).optional().or(z.literal("")),
  village_bn: z.string().trim().max(160).optional().or(z.literal("")),
  card_number: z.string().trim().max(64).optional().or(z.literal("")),
  private_phone: z
    .string()
    .trim()
    .regex(/^(?:\+88)?01[3-9]\d{8}$/, "সঠিক ১১ সংখ্যার মোবাইল নম্বর লিখুন।")
    .optional()
    .or(z.literal("")),
  issued_at: z.string().trim().max(20).optional().or(z.literal("")),
  status: z.enum(["ACTIVE", "PENDING", "SUSPENDED"]).default("ACTIVE"),
  is_public: z.boolean().default(true),
  note_bn: z.string().trim().max(300).optional().or(z.literal("")),
});

export async function GET(request: NextRequest) {
  try {
    const { user, supabase } = await getRequestAuth(request);
    const authed = requireRole(user, ["SUPER_ADMIN", "CHAIRMAN", "SECRETARY"]);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const { data, error } = await supabase
      .from("social_card_beneficiaries")
      .select(
        "id, card_type, ward_id, beneficiary_name_bn, guardian_name_bn, village_bn, card_number, private_phone, status, issued_at, is_public, created_at, wards(ward_number)"
      )
      .order("created_at", { ascending: false })
      .limit(500);

    if (error) {
      throw new ApiHttpError(
        500,
        "FETCH_FAILED",
        "কার্ডধারীদের তালিকা আনা যায়নি।",
        "Failed to load beneficiaries."
      );
    }

    return apiSuccess(data ?? []);
  } catch (err) {
    return apiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    verifyCsrfOrigin(request);
    const meta = getAuditMeta(request);
    const { user, supabase } = await getRequestAuth(request);
    const authed = requireRole(user, ["SUPER_ADMIN", "CHAIRMAN", "SECRETARY"]);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const parsed = createBeneficiarySchema.parse(await request.json());

    const { data, error } = await supabase
      .from("social_card_beneficiaries")
      .insert({
        card_type: parsed.card_type,
        ward_id: parsed.ward_id,
        beneficiary_name_bn: parsed.beneficiary_name_bn,
        guardian_name_bn: parsed.guardian_name_bn || null,
        village_bn: parsed.village_bn || null,
        card_number: parsed.card_number || null,
        private_phone: parsed.private_phone || null,
        issued_at: parsed.issued_at || null,
        status: parsed.status,
        is_public: parsed.is_public,
        note_bn: parsed.note_bn || null,
        created_by: authed.id,
      })
      .select("id, card_type, beneficiary_name_bn, status, is_public")
      .single();

    if (error || !data) {
      throw new ApiHttpError(
        500,
        "CREATE_FAILED",
        "কার্ডধারীর তথ্য সংরক্ষণ করা যায়নি।",
        "Failed to save beneficiary."
      );
    }

    await writeAuditLog({
      actorId: authed.id,
      actorRoleCode: authed.role,
      action: "SOCIAL_CARD_BENEFICIARY_CREATED",
      entityType: "social_card_beneficiaries",
      entityId: data.id,
      newData: {
        card_type: parsed.card_type,
        ward_id: parsed.ward_id,
        beneficiary_name_bn: parsed.beneficiary_name_bn,
      },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      requestId: meta.requestId,
    });

    return apiSuccess(data, { status: 201 });
  } catch (err) {
    return apiError(err);
  }
}
