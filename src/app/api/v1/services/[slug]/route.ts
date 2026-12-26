import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import { getPublicServiceBySlug } from "@/server/services/public-data.service";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const service = await getPublicServiceBySlug(slug);
    if (!service) {
      throw new ApiHttpError(
        404,
        "NOT_FOUND",
        "সেবার তথ্য পাওয়া যায়নি।",
        "Service not found."
      );
    }
    return apiSuccess(service, {
      headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" },
    });
  } catch (err) {
    return apiError(err);
  }
}
