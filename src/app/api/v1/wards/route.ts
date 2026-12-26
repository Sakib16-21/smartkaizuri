import { apiError, apiSuccess } from "@/lib/api/response";
import { listPublicWards } from "@/server/services/public-data.service";

export async function GET() {
  try {
    const { items } = await listPublicWards();
    return apiSuccess(items, {
      headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=1200" },
    });
  } catch (err) {
    return apiError(err);
  }
}
