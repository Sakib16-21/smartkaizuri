import { NextRequest, NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  executeBkashPayment,
  isBkashConfigured,
} from "@/server/services/bkash.service";
import { recalculateAssessmentTotals } from "@/server/services/holding-tax.service";

function redirectToResult(
  request: NextRequest,
  params: Record<string, string>
) {
  const appOrigin = (
    process.env.NEXT_PUBLIC_APP_URL ?? request.nextUrl.origin
  ).replace(/\/+$/, "");
  const url = new URL("/holding-tax", appOrigin);
  for (const [k, v] of Object.entries(params)) {
    if (v) url.searchParams.set(k, v);
  }
  return NextResponse.redirect(url);
}

export async function GET(request: NextRequest) {
  const paymentID = request.nextUrl.searchParams.get("paymentID") ?? "";
  const status = (request.nextUrl.searchParams.get("status") ?? "").toLowerCase();

  if (!paymentID || !isBkashConfigured()) {
    return redirectToResult(request, { payment: "failed" });
  }

  const admin = createAdminSupabaseClient();
  const { data: payment } = await admin
    .from("holding_tax_payments")
    .select(
      "id, holding_id, assessment_id, amount_bdt, status, receipt_number, holding_tax_accounts(holding_number)"
    )
    .eq("gateway_payment_id", paymentID)
    .maybeSingle();

  if (!payment) {
    return redirectToResult(request, { payment: "failed" });
  }

  const holdingObj = Array.isArray(payment.holding_tax_accounts)
    ? payment.holding_tax_accounts[0]
    : payment.holding_tax_accounts;
  const holdingNumber = holdingObj?.holding_number ?? "";

  // Idempotent guard: already completed.
  if (payment.status === "COMPLETED") {
    return redirectToResult(request, {
      number: holdingNumber,
      payment: "success",
      receipt: payment.receipt_number ?? "",
    });
  }

  if (status === "cancel") {
    await admin
      .from("holding_tax_payments")
      .update({ status: "CANCELLED" })
      .eq("id", payment.id);
    return redirectToResult(request, {
      number: holdingNumber,
      payment: "cancelled",
    });
  }

  if (status !== "success") {
    await admin
      .from("holding_tax_payments")
      .update({ status: "FAILED" })
      .eq("id", payment.id);
    return redirectToResult(request, {
      number: holdingNumber,
      payment: "failed",
    });
  }

  try {
    const execResult = await executeBkashPayment(paymentID);
    const paidAmount = Number(execResult.amount ?? 0);
    const expectedAmount = Number(payment.amount_bdt ?? 0);

    if (
      execResult.transactionStatus === "Completed" &&
      execResult.trxID &&
      Math.abs(paidAmount - expectedAmount) < 0.01
    ) {
      const paidAt = new Date().toISOString();
      await admin
        .from("holding_tax_payments")
        .update({
          status: "COMPLETED",
          gateway_trx_id: execResult.trxID,
          payer_phone: execResult.customerMsisdn ?? null,
          paid_at: paidAt,
          raw_gateway_meta: execResult,
        })
        .eq("id", payment.id);

      await recalculateAssessmentTotals({
        assessmentId: payment.assessment_id,
        latestPaymentMethod: "BKASH",
        latestReceiptNumber: payment.receipt_number ?? execResult.trxID,
        paidAt,
      });

      return redirectToResult(request, {
        number: holdingNumber,
        payment: "success",
        receipt: payment.receipt_number ?? "",
      });
    }

    await admin
      .from("holding_tax_payments")
      .update({
        status: "FAILED",
        raw_gateway_meta: execResult,
      })
      .eq("id", payment.id);

    return redirectToResult(request, {
      number: holdingNumber,
      payment: "failed",
    });
  } catch {
    await admin
      .from("holding_tax_payments")
      .update({ status: "FAILED" })
      .eq("id", payment.id);

    return redirectToResult(request, {
      number: holdingNumber,
      payment: "failed",
    });
  }
}
