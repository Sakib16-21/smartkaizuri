import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import { enforceRateLimit, getClientIp, verifyCsrfOrigin } from "@/lib/api/security";
import { getRequestAuth, requireAuth } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { validateFileUpload, type UploadBucket } from "@/lib/utils/file-check";

const PUBLIC_BUCKETS = new Set<UploadBucket>(["public-notices", "public-media"]);

export async function POST(request: NextRequest) {
  try {
    verifyCsrfOrigin(request);
    await enforceRateLimit(`upload:${getClientIp(request)}`, 10, 600);

    const { user } = await getRequestAuth(request);
    const authed = requireAuth(user);

    const formData = await request.formData();
    const bucket = String(formData.get("bucket") ?? "") as UploadBucket;
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      throw new ApiHttpError(
        400,
        "FILE_REQUIRED",
        "অনুগ্রহ করে একটি ফাইল নির্বাচন করুন।",
        "A file must be provided."
      );
    }

    // Only authorized staff can upload into public buckets.
    if (PUBLIC_BUCKETS.has(bucket)) {
      const canUpload =
        authed.role === "SUPER_ADMIN" ||
        authed.permissions.includes(PERMISSIONS.NOTICES_CREATE) ||
        authed.permissions.includes(PERMISSIONS.PROJECTS_MANAGE) ||
        authed.permissions.includes(PERMISSIONS.WARDS_MANAGE);
      if (!canUpload) {
        throw new ApiHttpError(
          403,
          "FORBIDDEN",
          "এই বিভাগে ফাইল আপলোড করার অনুমতি আপনার নেই।",
          "Forbidden upload bucket."
        );
      }
    }

    const buffer = new Uint8Array(await file.arrayBuffer());
    const check = validateFileUpload(bucket, file.name, file.type, buffer);
    if (!check.ok) {
      throw new ApiHttpError(400, "UPLOAD_INVALID", check.messageBn, check.messageEn);
    }

    const storagePath = `${authed.id}/${crypto.randomUUID()}${check.ext}`;
    const admin = createAdminSupabaseClient();
    const { error } = await admin.storage
      .from(bucket)
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      throw new ApiHttpError(
        500,
        "UPLOAD_FAILED",
        "ফাইল আপলোড করা যায়নি।",
        "Storage upload failed."
      );
    }

    return apiSuccess(
      {
        bucket,
        storage_path: storagePath,
        mime_type: file.type,
        file_size_bytes: buffer.byteLength,
      },
      { status: 201 }
    );
  } catch (err) {
    return apiError(err);
  }
}
