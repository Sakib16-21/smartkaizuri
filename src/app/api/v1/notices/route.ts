import { NextRequest } from "next/server";
import { apiError, apiSuccess, parsePagination } from "@/lib/api/response";
import { listPublicNotices } from "@/server/services/public-data.service";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const { page, limit } = parsePagination(sp);
    const { items, total } = await listPublicNotices({
      category: sp.get("category") ?? undefined,
      q: sp.get("q") ?? undefined,
      important: sp.get("important") === "1" || sp.get("important") === "true",
      archived: sp.get("archived") === "1" || sp.get("archived") === "true",
      page,
      limit,
    });

    return apiSuccess(items, {
      meta: { page, limit, total, hasNextPage: page * limit < total },
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" },
    });
  } catch (err) {
    return apiError(err);
  }
}
