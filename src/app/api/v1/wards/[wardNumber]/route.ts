import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import { getPublicWardDetail } from "@/server/services/public-data.service";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ wardNumber: string }> }
) {
  try {
    const { wardNumber } = await context.params;
    const num = Number(wardNumber);
    if (!Number.isInteger(num) || num < 1 || num > 9) {
      throw new ApiHttpError(
        400,
        "INVALID_WARD",
        "ওয়ার্ড নম্বর ১ থেকে ৯ এর মধ্যে হতে হবে।",
        "Ward number must be between 1 and 9."
      );
    }
    const detail = await getPublicWardDetail(num);
    if (!detail) {
      throw new ApiHttpError(404, "NOT_FOUND", "ওয়ার্ডটি পাওয়া যায়নি।", "Ward not found.");
    }
    return apiSuccess(detail);
  } catch (err) {
    return apiError(err);
  }
}
