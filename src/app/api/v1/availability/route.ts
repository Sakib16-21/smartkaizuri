import { apiError, apiSuccess } from "@/lib/api/response";
import { listPublicAvailability } from "@/server/services/public-data.service";

export async function GET() {
  try {
    const { items } = await listPublicAvailability();
    return apiSuccess(items, {
      headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" },
    });
  } catch (err) {
    return apiError(err);
  }
}
