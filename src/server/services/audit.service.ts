import "server-only";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { RoleCode } from "@/types/api";

interface AuditInput {
  actorId: string | null;
  actorRoleCode: RoleCode | "GUEST" | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  oldData?: unknown;
  newData?: unknown;
  ipAddress?: string | null;
  userAgent?: string | null;
  requestId?: string | null;
}

export async function writeAuditLog(input: AuditInput): Promise<void> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return;
  }

  try {
    const admin = createAdminSupabaseClient();
    await admin.from("audit_logs").insert({
      actor_id: input.actorId,
      actor_role_code: input.actorRoleCode,
      action: input.action,
      entity_type: input.entityType,
      entity_id: input.entityId ?? null,
      old_data: input.oldData ?? null,
      new_data: input.newData ?? null,
      ip_address: input.ipAddress ?? null,
      user_agent: input.userAgent?.slice(0, 300) ?? null,
      request_id: input.requestId ?? null,
    });
  } catch (err) {
    console.error("[audit_log] failed to record:", err);
  }
}
