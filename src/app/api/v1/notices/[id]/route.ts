import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import { getPublicNoticeById } from "@/server/services/public-data.service";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const notice = await getPublicNoticeById(id);
    if (!notice) {
      throw new ApiHttpError(
        404,
        "NOT_FOUND",
        "নোটিশটি পাওয়া যায়নি।",
        "Notice not found."
      );
    }
    return apiSuccess(notice, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" },
    });
  } catch (err) {
    return apiError(err);
  }
}
