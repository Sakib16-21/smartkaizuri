import "server-only";
import crypto from "crypto";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { isBkashConfigured } from "./bkash.service";

const BN_TO_EN: Record<string, string> = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};

export function normalizeHoldingNumber(raw: string): string {
  return raw
    .trim()
    .replace(/[০-৯]/g, (ch) => BN_TO_EN[ch] ?? ch)
    .replace(/[\s\-_]/g, "")
    .toUpperCase();
}

export function maskOwnerName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "তথ্য সংরক্ষিত";
  return parts
    .map((part, idx) => {
      if (idx === 0) return part;
      const chars = Array.from(part);
      if (chars.length <= 2) return `${chars[0]}*`;
      return `${chars.slice(0, 2).join("")}${"*".repeat(Math.min(chars.length - 2, 3))}`;
    })
    .join(" ");
}

export function generateReceiptNumber(): string {
  const year = new Date().getFullYear();
  const code = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `KZ-HT-${year}-${code}`;
}

export const HOLDING_TYPE_LABELS: Record<string, string> = {
  RESIDENTIAL: "আবাসিক",
  COMMERCIAL: "বাণিজ্যিক",
  MIXED: "মিশ্র (আবাসিক ও বাণিজ্যিক)",
  INSTITUTIONAL: "প্রাতিষ্ঠানিক",
  OTHER: "অন্যান্য",
};

export interface PublicHoldingAssessment {
  id: string;
  fiscal_year: string;
  assessed_amount_bdt: number;
  surcharge_bdt: number;
  total_payable_bdt: number;
  paid_amount_bdt: number;
  due_amount_bdt: number;
  status: "DUE" | "PARTIAL" | "PAID" | "EXEMPT";
  due_date: string | null;
  receipt_number: string | null;
  paid_at: string | null;
  payment_method: string | null;
  note_bn: string | null;
}

export interface PublicHoldingPayment {
  id: string;
  assessment_id: string;
  amount_bdt: number;
  payment_method: string;
  gateway_trx_id: string | null;
  receipt_number: string | null;
  paid_at: string | null;
}

export interface PublicHoldingLookupData {
  id: string;
  holding_number: string;
  owner_name_masked: string;
  ward_number: number | null;
  ward_name_bn: string | null;
  village_bn: string | null;
  holding_type: string;
  holding_type_label_bn: string;
  annual_tax_bdt: number;
  total_assessed_bdt: number;
  total_paid_bdt: number;
  total_due_bdt: number;
  is_placeholder: boolean;
  assessments: PublicHoldingAssessment[];
  payments: PublicHoldingPayment[];
}

export type HoldingLookupResult =
  | { status: "found"; data: PublicHoldingLookupData; bkashEnabled: boolean }
  | { status: "not_found"; holdingNumber: string; bkashEnabled: boolean }
  | { status: "migration_pending"; bkashEnabled: boolean }
  | { status: "unconfigured"; bkashEnabled: boolean };

function isMissingRelationError(err: { code?: string; message?: string } | null) {
  if (!err) return false;
  return (
    err.code === "42P01" ||
    err.code === "PGRST205" ||
    (err.message ?? "").toLowerCase().includes("does not exist") ||
    (err.message ?? "").toLowerCase().includes("schema cache")
  );
}

export async function lookupHoldingTaxPublic(
  rawNumber: string
): Promise<HoldingLookupResult> {
  const bkashEnabled = isBkashConfigured();
  const normalized = normalizeHoldingNumber(rawNumber);

  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { status: "unconfigured", bkashEnabled };
  }

  const admin = createAdminSupabaseClient();
  const { data: account, error: accountError } = await admin
    .from("holding_tax_accounts")
    .select(
      "id, holding_number, owner_name_bn, ward_id, village_bn, holding_type, annual_tax_bdt, is_active, is_placeholder, wards(ward_number, name_bn)"
    )
    .eq("holding_number", normalized)
    .eq("is_active", true)
    .maybeSingle();

  if (accountError) {
    if (isMissingRelationError(accountError)) {
      return { status: "migration_pending", bkashEnabled };
    }
    throw new Error(accountError.message);
  }

  if (!account) {
    return { status: "not_found", holdingNumber: normalized, bkashEnabled };
  }

  const [assessmentsRes, paymentsRes] = await Promise.all([
    admin
      .from("holding_tax_assessments")
      .select(
        "id, fiscal_year, assessed_amount_bdt, surcharge_bdt, paid_amount_bdt, status, due_date, receipt_number, paid_at, payment_method, note_bn"
      )
      .eq("holding_id", account.id)
      .order("fiscal_year", { ascending: false }),
    admin
      .from("holding_tax_payments")
      .select(
        "id, assessment_id, amount_bdt, payment_method, gateway_trx_id, receipt_number, paid_at"
      )
      .eq("holding_id", account.id)
      .eq("status", "COMPLETED")
      .order("paid_at", { ascending: false }),
  ]);

  const rawAssessments = assessmentsRes.data ?? [];
  const assessments: PublicHoldingAssessment[] = rawAssessments.map((row) => {
    const assessed = Number(row.assessed_amount_bdt ?? 0);
    const surcharge = Number(row.surcharge_bdt ?? 0);
    const totalPayable = assessed + surcharge;
    const paid = Number(row.paid_amount_bdt ?? 0);
    const due = row.status === "EXEMPT" ? 0 : Math.max(totalPayable - paid, 0);
    return {
      id: row.id,
      fiscal_year: row.fiscal_year,
      assessed_amount_bdt: assessed,
      surcharge_bdt: surcharge,
      total_payable_bdt: totalPayable,
      paid_amount_bdt: paid,
      due_amount_bdt: due,
      status: row.status,
      due_date: row.due_date,
      receipt_number: row.receipt_number,
      paid_at: row.paid_at,
      payment_method: row.payment_method,
      note_bn: row.note_bn,
    };
  });

  const totalAssessed = assessments.reduce((sum, a) => sum + a.total_payable_bdt, 0);
  const totalPaid = assessments.reduce((sum, a) => sum + a.paid_amount_bdt, 0);
  const totalDue = assessments.reduce((sum, a) => sum + a.due_amount_bdt, 0);

  const wardObj = Array.isArray(account.wards) ? account.wards[0] : account.wards;

  return {
    status: "found",
    bkashEnabled,
    data: {
      id: account.id,
      holding_number: account.holding_number,
      owner_name_masked: maskOwnerName(account.owner_name_bn),
      ward_number: wardObj?.ward_number ?? null,
      ward_name_bn: wardObj?.name_bn ?? null,
      village_bn: account.village_bn,
      holding_type: account.holding_type,
      holding_type_label_bn: HOLDING_TYPE_LABELS[account.holding_type] ?? "অন্যান্য",
      annual_tax_bdt: Number(account.annual_tax_bdt ?? 0),
      total_assessed_bdt: totalAssessed,
      total_paid_bdt: totalPaid,
      total_due_bdt: totalDue,
      is_placeholder: account.is_placeholder,
      assessments,
      payments: (paymentsRes.data ?? []).map((p) => ({
        id: p.id,
        assessment_id: p.assessment_id,
        amount_bdt: Number(p.amount_bdt ?? 0),
        payment_method: p.payment_method,
        gateway_trx_id: p.gateway_trx_id,
        receipt_number: p.receipt_number,
        paid_at: p.paid_at,
      })),
    },
  };
}

export async function recalculateAssessmentTotals(params: {
  assessmentId: string;
  latestPaymentMethod: string;
  latestReceiptNumber: string;
  paidAt: string;
}) {
  const admin = createAdminSupabaseClient();
  const [{ data: assessment }, { data: completedPayments }] = await Promise.all([
    admin
      .from("holding_tax_assessments")
      .select("id, assessed_amount_bdt, surcharge_bdt, status")
      .eq("id", params.assessmentId)
      .single(),
    admin
      .from("holding_tax_payments")
      .select("amount_bdt")
      .eq("assessment_id", params.assessmentId)
      .eq("status", "COMPLETED"),
  ]);

  if (!assessment) return;

  const totalPayable =
    Number(assessment.assessed_amount_bdt ?? 0) +
    Number(assessment.surcharge_bdt ?? 0);
  const totalPaid = (completedPayments ?? []).reduce(
    (sum, p) => sum + Number(p.amount_bdt ?? 0),
    0
  );

  const nextStatus =
    assessment.status === "EXEMPT"
      ? "EXEMPT"
      : totalPaid >= totalPayable && totalPayable > 0
      ? "PAID"
      : totalPaid > 0
      ? "PARTIAL"
      : "DUE";

  await admin
    .from("holding_tax_assessments")
    .update({
      paid_amount_bdt: totalPaid,
      status: nextStatus,
      receipt_number: params.latestReceiptNumber,
      paid_at: params.paidAt,
      payment_method: params.latestPaymentMethod,
    })
    .eq("id", params.assessmentId);
}
