import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import { enforceRateLimit, getAuditMeta } from "@/lib/api/security";
import {
  lookupHoldingTaxPublic,
  normalizeHoldingNumber,
} from "@/server/services/holding-tax.service";

export async function GET(request: NextRequest) {
  try {
    const meta = getAuditMeta(request);
    const ipKey = meta.ipHash ?? meta.ipAddress ?? "unknown";
    await enforceRateLimit(`holding_tax_lookup:${ipKey}`, 30, 300, {
      lockSeconds: 600,
      lockedMessageBn:
        "অল্প সময়ে বেশিবার খোঁজা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।",
    });

    const raw = request.nextUrl.searchParams.get("number") ?? "";
    const normalized = normalizeHoldingNumber(raw);

    if (normalized.length < 3 || normalized.length > 32) {
      throw new ApiHttpError(
        400,
        "INVALID_HOLDING_NUMBER",
        "অনুগ্রহ করে সঠিক হোল্ডিং ট্যাক্স নাম্বার লিখুন (যেমন: 0001000616)।",
        "Invalid holding tax number."
      );
    }

    const result = await lookupHoldingTaxPublic(normalized);
    if (result.status === "unconfigured") {
      throw new ApiHttpError(
        503,
        "SERVICE_UNCONFIGURED",
        "ডাটাবেস সংযোগ এখনো সম্পন্ন হয়নি। অনুগ্রহ করে পরে চেষ্টা করুন।",
        "Supabase backend is not configured."
      );
    }

    if (result.status === "migration_pending") {
      throw new ApiHttpError(
        503,
        "HOLDING_TAX_NOT_READY",
        "হোল্ডিং ট্যাক্স ডাটাবেস টেবিল এখনো তৈরি হয়নি (migration 0013 চালানো প্রয়োজন)।",
        "Holding tax migration pending."
      );
    }

    if (result.status === "not_found") {
      throw new ApiHttpError(
        404,
        "HOLDING_NOT_FOUND",
        "এই হোল্ডিং ট্যাক্স নাম্বারের কোনো তথ্য পাওয়া যায়নি। নাম্বারটি যাচাই করুন অথবা ইউনিয়ন পরিষদ কার্যালয়ে যোগাযোগ করুন।",
        "Holding number not found."
      );
    }

    return apiSuccess({
      holding: result.data,
      bkashEnabled: result.bkashEnabled,
    });
  } catch (err) {
    return apiError(err);
  }
}
