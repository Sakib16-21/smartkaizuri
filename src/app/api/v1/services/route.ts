import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { listPublicServices } from "@/server/services/public-data.service";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const { items } = await listPublicServices({
      q: sp.get("q") ?? undefined,
      category: sp.get("category") ?? undefined,
    });
    return apiSuccess(items, {
      headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" },
    });
  } catch (err) {
    return apiError(err);
  }
}
