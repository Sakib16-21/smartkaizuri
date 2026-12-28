import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import {
  assertIpNotBlocked,
  enforceRateLimit,
  getAuditMeta,
  verifyCsrfOrigin,
} from "@/lib/api/security";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  createBkashPayment,
  isBkashConfigured,
} from "@/server/services/bkash.service";
import {
  generateReceiptNumber,
  normalizeHoldingNumber,
} from "@/server/services/holding-tax.service";

const createPaymentSchema = z.object({
  holding_number: z.string().trim().min(3).max(32),
  assessment_id: z.string().uuid("সঠিক অর্থবছর নির্বাচন করুন।"),
});

export async function POST(request: NextRequest) {
  try {
    verifyCsrfOrigin(request);
    const meta = getAuditMeta(request);
    await assertIpNotBlocked(meta.ipAddress);

    const ipKey = meta.ipHash ?? meta.ipAddress ?? "unknown";
    await enforceRateLimit(`holding_tax_pay_init:${ipKey}`, 10, 600, {
      lockSeconds: 900,
      lockedMessageBn:
        "অল্প সময়ে বেশিবার পেমেন্ট চেষ্টা করা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর চেষ্টা করুন।",
    });

    if (!isBkashConfigured()) {
      throw new ApiHttpError(
        503,
        "BKASH_NOT_CONFIGURED",
        "অনলাইন bKash পেমেন্ট গেটওয়ে এখনো চালু হয়নি। আপাতত ইউনিয়ন পরিষদ কার্যালয়ে এসে হোল্ডিং ট্যাক্স পরিশোধ করুন।",
        "bKash merchant credentials are not configured."
      );
    }

    if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new ApiHttpError(
        503,
        "SERVICE_UNCONFIGURED",
        "ডাটাবেস সংযোগ সম্পন্ন হয়নি।",
        "Supabase backend is not configured."
      );
    }

    const parsed = createPaymentSchema.parse(await request.json());
    const holdingNumber = normalizeHoldingNumber(parsed.holding_number);

    const admin = createAdminSupabaseClient();
    const { data: account } = await admin
      .from("holding_tax_accounts")
      .select("id, holding_number, is_active")
      .eq("holding_number", holdingNumber)
      .eq("is_active", true)
      .maybeSingle();

    if (!account) {
      throw new ApiHttpError(
        404,
        "HOLDING_NOT_FOUND",
        "হোল্ডিং নাম্বার পাওয়া যায়নি।",
        "Holding not found."
      );
    }

    const { data: assessment } = await admin
      .from("holding_tax_assessments")
      .select("id, holding_id, fiscal_year, assessed_amount_bdt, surcharge_bdt, paid_amount_bdt, status")
      .eq("id", parsed.assessment_id)
      .eq("holding_id", account.id)
      .maybeSingle();

    if (!assessment) {
      throw new ApiHttpError(
        404,
        "ASSESSMENT_NOT_FOUND",
        "নির্বাচিত অর্থবছরের কর তথ্য পাওয়া যায়নি।",
        "Assessment not found."
      );
    }

    if (assessment.status === "PAID" || assessment.status === "EXEMPT") {
      throw new ApiHttpError(
        409,
        "ALREADY_PAID",
        "এই অর্থবছরের হোল্ডিং ট্যাক্স ইতিমধ্যে পরিশোধিত।",
        "Assessment is already settled."
      );
    }

    // Always compute payable due server-side — never trust client-supplied amounts.
    const dueAmount = Number(
      (
        Number(assessment.assessed_amount_bdt ?? 0) +
        Number(assessment.surcharge_bdt ?? 0) -
        Number(assessment.paid_amount_bdt ?? 0)
      ).toFixed(2)
    );

    if (dueAmount <= 0) {
      throw new ApiHttpError(
        409,
        "NO_DUE_AMOUNT",
        "এই অর্থবছরে কোনো বকেয়া কর নেই।",
        "No due amount remaining."
      );
    }

    const receiptNumber = generateReceiptNumber();
    const appOrigin = (
      process.env.NEXT_PUBLIC_APP_URL ?? request.nextUrl.origin
    ).replace(/\/+$/, "");
    const callbackUrl = `${appOrigin}/api/v1/holding-tax/pay/bkash/callback`;

    const bkash = await createBkashPayment({
      amountBdt: dueAmount,
      merchantInvoiceNumber: receiptNumber,
      callbackUrl,
      payerReference: account.holding_number,
    });

    const { error: insertError } = await admin
      .from("holding_tax_payments")
      .insert({
        holding_id: account.id,
        assessment_id: assessment.id,
        amount_bdt: dueAmount,
        payment_method: "BKASH",
        status: "PENDING",
        gateway_payment_id: bkash.paymentID,
        receipt_number: receiptNumber,
      });

    if (insertError) {
      throw new ApiHttpError(
        500,
        "PAYMENT_RECORD_FAILED",
        "পেমেন্ট শুরু করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
        "Failed to record pending payment."
      );
    }

    return apiSuccess({
      paymentID: bkash.paymentID,
      bkashURL: bkash.bkashURL,
      amountBdt: dueAmount,
      receiptNumber,
    });
  } catch (err) {
    return apiError(err);
  }
}
