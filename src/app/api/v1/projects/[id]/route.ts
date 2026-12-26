import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import { getPublicProjectById } from "@/server/services/public-data.service";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const project = await getPublicProjectById(id);
    if (!project) {
      throw new ApiHttpError(
        404,
        "NOT_FOUND",
        "প্রকল্পটি পাওয়া যায়নি।",
        "Project not found."
      );
    }
    return apiSuccess(project);
  } catch (err) {
    return apiError(err);
  }
}
