import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import { getAuditMeta, verifyCsrfOrigin } from "@/lib/api/security";
import {
  checkStaffMfaIfRequired,
  getRequestAuth,
  requireRole,
} from "@/lib/auth/session";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { writeAuditLog } from "@/server/services/audit.service";

const blockIpSchema = z.object({
  ip_address: z.string().trim().min(3).max(64),
  reason_bn: z
    .string()
    .trim()
    .min(2)
    .max(300)
    .default("অপব্যবহার বা স্প্যাম চেষ্টা"),
  hours: z.number().int().min(1).max(8760).nullable().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { user, supabase } = await getRequestAuth(request);
    const authed = requireRole(user, ["SUPER_ADMIN"]);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const { data, error } = await supabase
      .from("blocked_ips")
      .select("ip_address, reason_bn, expires_at, created_at")
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      throw new ApiHttpError(
        500,
        "FETCH_FAILED",
        "ব্লক করা IP তালিকা আনা যায়নি।",
        "Failed to load blocked IPs."
      );
    }
    return apiSuccess(data ?? []);
  } catch (err) {
    return apiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    verifyCsrfOrigin(request);
    const meta = getAuditMeta(request);
    const { user, supabase } = await getRequestAuth(request);
    const authed = requireRole(user, ["SUPER_ADMIN"]);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const parsed = blockIpSchema.parse(await request.json());
    const expiresAt = parsed.hours
      ? new Date(Date.now() + parsed.hours * 3600 * 1000).toISOString()
      : null;

    const admin = createAdminSupabaseClient();
    const { data, error } = await admin
      .from("blocked_ips")
      .upsert({
        ip_address: parsed.ip_address,
        reason_bn: parsed.reason_bn,
        blocked_by: authed.id,
        expires_at: expiresAt,
      })
      .select("ip_address, reason_bn, expires_at, created_at")
      .single();

    if (error || !data) {
      throw new ApiHttpError(
        400,
        "BLOCK_FAILED",
        "IP ব্লক করা যায়নি। সঠিক IP ঠিকানা দিন।",
        "Failed to block IP address."
      );
    }

    await writeAuditLog({
      actorId: authed.id,
      actorRoleCode: authed.role,
      action: "IP_BLOCKED",
      entityType: "blocked_ips",
      entityId: parsed.ip_address,
      newData: data,
      ...meta,
    });

    return apiSuccess(data, { status: 201 });
  } catch (err) {
    return apiError(err);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    verifyCsrfOrigin(request);
    const meta = getAuditMeta(request);
    const { user, supabase } = await getRequestAuth(request);
    const authed = requireRole(user, ["SUPER_ADMIN"]);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const ip = request.nextUrl.searchParams.get("ip")?.trim();
    if (!ip) {
      throw new ApiHttpError(400, "IP_REQUIRED", "IP ঠিকানা দিন।", "IP required.");
    }

    const admin = createAdminSupabaseClient();
    const { error } = await admin.from("blocked_ips").delete().eq("ip_address", ip);
    if (error) {
      throw new ApiHttpError(400, "UNBLOCK_FAILED", "IP আনব্লক করা যায়নি।", "Failed.");
    }

    await writeAuditLog({
      actorId: authed.id,
      actorRoleCode: authed.role,
      action: "IP_UNBLOCKED",
      entityType: "blocked_ips",
      entityId: ip,
      ...meta,
    });

    return apiSuccess({ ip_address: ip, unblocked: true });
  } catch (err) {
    return apiError(err);
  }
}
