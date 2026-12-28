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
import { normalizeHoldingNumber } from "@/server/services/holding-tax.service";
import { writeAuditLog } from "@/server/services/audit.service";

const createHoldingSchema = z.object({
  holding_number: z.string().trim().min(3, "হোল্ডিং নাম্বার লিখুন।").max(32),
  owner_name_bn: z.string().trim().min(2, "মালিকের নাম লিখুন।").max(160),
  father_or_husband_bn: z.string().trim().max(160).optional().or(z.literal("")),
  phone: z
    .string()
    .trim()
    .regex(/^(?:\+88)?01[3-9]\d{8}$/, "সঠিক ১১ সংখ্যার মোবাইল নম্বর লিখুন।")
    .optional()
    .or(z.literal("")),
  ward_id: z.string().uuid().optional().or(z.literal("")),
  village_bn: z.string().trim().max(160).optional().or(z.literal("")),
  holding_type: z
    .enum(["RESIDENTIAL", "COMMERCIAL", "MIXED", "INSTITUTIONAL", "OTHER"])
    .default("RESIDENTIAL"),
  annual_tax_bdt: z.coerce.number().min(0).max(10000000),
  fiscal_year: z.string().trim().min(4).max(20).optional().or(z.literal("")),
  surcharge_bdt: z.coerce.number().min(0).max(10000000).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { user, supabase } = await getRequestAuth(request);
    const authed = requireRole(user, ["SUPER_ADMIN", "CHAIRMAN", "SECRETARY"]);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const { data, error } = await supabase
      .from("holding_tax_accounts")
      .select(
        "id, holding_number, owner_name_bn, phone, village_bn, holding_type, annual_tax_bdt, is_active, created_at, wards(ward_number, name_bn), holding_tax_assessments(id, fiscal_year, assessed_amount_bdt, surcharge_bdt, paid_amount_bdt, status, receipt_number, payment_method, paid_at)"
      )
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      throw new ApiHttpError(
        500,
        "FETCH_FAILED",
        "হোল্ডিং ট্যাক্স তালিকা আনা যায়নি।",
        "Failed to load holding tax accounts."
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

    const parsed = createHoldingSchema.parse(await request.json());
    const holdingNumber = normalizeHoldingNumber(parsed.holding_number);

    const { data: account, error } = await supabase
      .from("holding_tax_accounts")
      .insert({
        holding_number: holdingNumber,
        owner_name_bn: parsed.owner_name_bn,
        father_or_husband_bn: parsed.father_or_husband_bn || null,
        phone: parsed.phone || null,
        ward_id: parsed.ward_id || null,
        village_bn: parsed.village_bn || null,
        holding_type: parsed.holding_type,
        annual_tax_bdt: parsed.annual_tax_bdt,
        is_active: true,
        is_placeholder: false,
      })
      .select("id, holding_number, owner_name_bn, annual_tax_bdt")
      .single();

    if (error || !account) {
      if (error?.code === "23505") {
        throw new ApiHttpError(
          409,
          "DUPLICATE_HOLDING",
          "এই হোল্ডিং ট্যাক্স নাম্বারটি ইতিমধ্যে যুক্ত আছে।",
          "Duplicate holding number."
        );
      }
      throw new ApiHttpError(
        500,
        "CREATE_FAILED",
        "হোল্ডিং অ্যাকাউন্ট তৈরি করা যায়নি।",
        "Failed to create holding account."
      );
    }

    if (parsed.fiscal_year) {
      await supabase.from("holding_tax_assessments").insert({
        holding_id: account.id,
        fiscal_year: parsed.fiscal_year,
        assessed_amount_bdt: parsed.annual_tax_bdt,
        surcharge_bdt: parsed.surcharge_bdt ?? 0,
        paid_amount_bdt: 0,
        status: "DUE",
      });
    }

    await writeAuditLog({
      actorId: authed.id,
      actorRoleCode: authed.role,
      action: "HOLDING_TAX_ACCOUNT_CREATED",
      entityType: "holding_tax_accounts",
      entityId: account.id,
      newData: { holding_number: holdingNumber, annual_tax_bdt: parsed.annual_tax_bdt },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      requestId: meta.requestId,
    });

    return apiSuccess(account, { status: 201 });
  } catch (err) {
    return apiError(err);
  }
}
