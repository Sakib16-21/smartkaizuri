import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import {
  enforceRateLimit,
  getAuditMeta,
  verifyCsrfOrigin,
} from "@/lib/api/security";
import { getRequestAuth, requireAuth } from "@/lib/auth/session";
import { isStaffRole, PERMISSIONS } from "@/lib/auth/permissions";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  BUCKET_RULES,
  validateFileUpload,
  type UploadBucket,
} from "@/lib/utils/file-check";
import { writeAuditLog } from "@/server/services/audit.service";

const PUBLIC_BUCKETS = new Set<UploadBucket>(["public-notices", "public-media"]);

export async function POST(request: NextRequest) {
  try {
    verifyCsrfOrigin(request);
    const meta = getAuditMeta(request);
    await enforceRateLimit(`upload_ip:${meta.ipAddress ?? "unknown"}`, 10, 600);

    const { user } = await getRequestAuth(request);
    const authed = requireAuth(user);

    // Daily per-user upload quota prevents storage exhaustion / orphan spam.
    const dailyQuota = isStaffRole(authed.role) ? 100 : 20;
    await enforceRateLimit(`upload_daily:${authed.id}`, dailyQuota, 86400, {
      lockedMessageBn: "আজকের ফাইল আপলোড সীমা পূর্ণ হয়েছে। আগামীকাল আবার চেষ্টা করুন।",
    });

    const formData = await request.formData();
    const bucketRaw = String(formData.get("bucket") ?? "");
    if (!(bucketRaw in BUCKET_RULES)) {
      throw new ApiHttpError(
        400,
        "UPLOAD_INVALID",
        "অবৈধ ফাইল বিভাগ।",
        "Invalid upload bucket."
      );
    }
    const bucket = bucketRaw as UploadBucket;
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

    await writeAuditLog({
      actorId: authed.id,
      actorRoleCode: authed.role,
      action: "FILE_UPLOADED",
      entityType: "storage",
      entityId: storagePath,
      newData: { bucket, mime_type: file.type, file_size_bytes: buffer.byteLength },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      requestId: meta.requestId,
    });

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
