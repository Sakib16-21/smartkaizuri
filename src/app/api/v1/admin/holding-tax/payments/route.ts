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
import {
  generateReceiptNumber,
  recalculateAssessmentTotals,
} from "@/server/services/holding-tax.service";
import { writeAuditLog } from "@/server/services/audit.service";

const addAssessmentOrPaymentSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("add_assessment"),
    holding_id: z.string().uuid(),
    fiscal_year: z.string().trim().min(4, "অর্থবছর লিখুন।").max(20),
    assessed_amount_bdt: z.coerce.number().min(0).max(10000000),
    surcharge_bdt: z.coerce.number().min(0).max(10000000).default(0),
    note_bn: z.string().trim().max(300).optional().or(z.literal("")),
  }),
  z.object({
    action: z.literal("record_payment"),
    assessment_id: z.string().uuid(),
    amount_bdt: z.coerce.number().positive("সঠিক টাকার পরিমাণ লিখুন।").max(10000000),
    payment_method: z.enum(["CASH", "BANK", "BKASH", "OTHER"]).default("CASH"),
    gateway_trx_id: z.string().trim().max(120).optional().or(z.literal("")),
  }),
]);

export async function POST(request: NextRequest) {
  try {
    verifyCsrfOrigin(request);
    const meta = getAuditMeta(request);
    const { user, supabase } = await getRequestAuth(request);
    const authed = requireRole(user, ["SUPER_ADMIN", "CHAIRMAN", "SECRETARY"]);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const parsed = addAssessmentOrPaymentSchema.parse(await request.json());

    if (parsed.action === "add_assessment") {
      const { data, error } = await supabase
        .from("holding_tax_assessments")
        .insert({
          holding_id: parsed.holding_id,
          fiscal_year: parsed.fiscal_year,
          assessed_amount_bdt: parsed.assessed_amount_bdt,
          surcharge_bdt: parsed.surcharge_bdt,
          paid_amount_bdt: 0,
          status: "DUE",
          note_bn: parsed.note_bn || null,
        })
        .select("id, fiscal_year, assessed_amount_bdt, status")
        .single();

      if (error || !data) {
        if (error?.code === "23505") {
          throw new ApiHttpError(
            409,
            "DUPLICATE_ASSESSMENT",
            "এই অর্থবছরের কর ইতিমধ্যে যুক্ত আছে।",
            "Fiscal year assessment already exists."
          );
        }
        throw new ApiHttpError(
          500,
          "ASSESSMENT_FAILED",
          "অর্থবছরের কর যোগ করা যায়নি।",
          "Failed to add assessment."
        );
      }

      await writeAuditLog({
        actorId: authed.id,
        actorRoleCode: authed.role,
        action: "HOLDING_TAX_ASSESSMENT_ADDED",
        entityType: "holding_tax_assessments",
        entityId: data.id,
        newData: parsed,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        requestId: meta.requestId,
      });

      return apiSuccess(data, { status: 201 });
    }

    // Record offline / manual verified payment
    const { data: assessment } = await supabase
      .from("holding_tax_assessments")
      .select("id, holding_id, assessed_amount_bdt, surcharge_bdt, paid_amount_bdt, status")
      .eq("id", parsed.assessment_id)
      .maybeSingle();

    if (!assessment) {
      throw new ApiHttpError(
        404,
        "ASSESSMENT_NOT_FOUND",
        "অর্থবছরের কর তথ্য পাওয়া যায়নি।",
        "Assessment not found."
      );
    }

    const receiptNumber = generateReceiptNumber();
    const paidAt = new Date().toISOString();

    const { data: payment, error: payError } = await supabase
      .from("holding_tax_payments")
      .insert({
        holding_id: assessment.holding_id,
        assessment_id: assessment.id,
        amount_bdt: parsed.amount_bdt,
        payment_method: parsed.payment_method,
        status: "COMPLETED",
        gateway_trx_id: parsed.gateway_trx_id || null,
        receipt_number: receiptNumber,
        paid_at: paidAt,
        recorded_by: authed.id,
      })
      .select("id, receipt_number, amount_bdt, payment_method, paid_at")
      .single();

    if (payError || !payment) {
      throw new ApiHttpError(
        500,
        "PAYMENT_SAVE_FAILED",
        "পেমেন্ট সংরক্ষণ করা যায়নি।",
        "Failed to record payment."
      );
    }

    await recalculateAssessmentTotals({
      assessmentId: assessment.id,
      latestPaymentMethod: parsed.payment_method,
      latestReceiptNumber: receiptNumber,
      paidAt,
    });

    await writeAuditLog({
      actorId: authed.id,
      actorRoleCode: authed.role,
      action: "HOLDING_TAX_PAYMENT_RECORDED",
      entityType: "holding_tax_payments",
      entityId: payment.id,
      newData: {
        assessment_id: assessment.id,
        amount_bdt: parsed.amount_bdt,
        payment_method: parsed.payment_method,
        receipt_number: receiptNumber,
      },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      requestId: meta.requestId,
    });

    return apiSuccess(payment, { status: 201 });
  } catch (err) {
    return apiError(err);
  }
}
