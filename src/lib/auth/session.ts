import "server-only";
import { NextRequest } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createBearerSupabaseClient } from "@/lib/supabase/bearer";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import type { AuthUserContext, Locale, RoleCode } from "@/types/api";
import { ApiHttpError } from "@/lib/api/errors";

interface ProfileRow {
  id: string;
  ward_id: string | null;
  full_name_bn: string;
  full_name_en: string | null;
  phone: string | null;
  designation_bn: string | null;
  preferred_locale: Locale;
  is_active: boolean;
  role_id: string;
  roles: { code: RoleCode; name_bn: string } | { code: RoleCode; name_bn: string }[] | null;
}

async function resolveAuthContext(
  supabase: SupabaseClient,
  authMethod: "cookie" | "bearer",
  explicitToken?: string
): Promise<AuthUserContext | null> {
  const {
    data: { user },
    error: authError,
  } = explicitToken
    ? await supabase.auth.getUser(explicitToken)
    : await supabase.auth.getUser();

  if (authError || !user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select(
      "id, ward_id, full_name_bn, full_name_en, phone, designation_bn, preferred_locale, is_active, role_id, roles(code, name_bn)"
    )
    .eq("id", user.id)
    .single<ProfileRow>();

  if (profileError || !profile || !profile.is_active) return null;

  const roleObj = Array.isArray(profile.roles)
    ? profile.roles[0]
    : profile.roles;
  if (!roleObj) return null;

  let permissions: string[] = [];
  if (roleObj.code !== "CITIZEN") {
    const { data: rpRows } = await supabase
      .from("role_permissions")
      .select("permissions(code)")
      .eq("role_id", profile.role_id);

    if (rpRows) {
      permissions = rpRows
        .map((row) => {
          const perm = (row as { permissions?: { code?: string } | { code?: string }[] | null })
            .permissions;
          if (Array.isArray(perm)) return perm[0]?.code ?? null;
          return perm?.code ?? null;
        })
        .filter((code): code is string => Boolean(code));
    }
  }

  return {
    id: profile.id,
    email: user.email ?? null,
    role: roleObj.code,
    roleNameBn: roleObj.name_bn,
    wardId: profile.ward_id,
    fullNameBn: profile.full_name_bn,
    fullNameEn: profile.full_name_en,
    phone: profile.phone,
    designationBn: profile.designation_bn,
    preferredLocale: profile.preferred_locale === "en" ? "en" : "bn",
    isActive: profile.is_active,
    permissions,
    authMethod,
  };
}

/**
 * Dual-mode auth resolver for /api/v1/* endpoints:
 * - Future Android/Expo app: `Authorization: Bearer <access_token>`
 * - Web browser: HttpOnly Supabase SSR cookies
 */
export async function getRequestAuth(request?: NextRequest): Promise<{
  user: AuthUserContext | null;
  supabase: SupabaseClient;
}> {
  if (!isSupabaseConfigured()) {
    throw new ApiHttpError(
      503,
      "SERVICE_UNCONFIGURED",
      "ডাটাবেস সংযোগ এখনো সম্পন্ন হয়নি। অনুগ্রহ করে .env.local সেটআপ করুন।",
      "Supabase backend is not configured yet."
    );
  }

  const authHeader = request?.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    const bearerClient = createBearerSupabaseClient(token);
    const user = token
      ? await resolveAuthContext(bearerClient, "bearer", token)
      : null;
    return { user, supabase: bearerClient };
  }

  const serverClient = await createServerSupabaseClient();
  const user = await resolveAuthContext(serverClient, "cookie");
  return { user, supabase: serverClient };
}

/**
 * Safe helper for layouts/pages that may render before Supabase env vars are set.
 */
export async function getOptionalServerUser(): Promise<AuthUserContext | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const serverClient = await createServerSupabaseClient();
    return await resolveAuthContext(serverClient, "cookie");
  } catch {
    return null;
  }
}

export async function checkStaffMfaIfRequired(
  supabase: SupabaseClient,
  role: RoleCode
): Promise<void> {
  if (
    process.env.REQUIRE_STAFF_MFA !== "true" ||
    role === "CITIZEN"
  ) {
    return;
  }

  const { data, error } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error || data?.currentLevel !== "aal2") {
    throw new ApiHttpError(
      403,
      "MFA_REQUIRED",
      "এই প্রশাসনিক কাজটি করতে অনুগ্রহ করে টু-ফ্যাক্টর যাচাইকরণ (2FA/MFA) সম্পন্ন করুন।",
      "Multi-factor authentication (AAL2) is required for staff actions."
    );
  }
}

export function requireAuth(user: AuthUserContext | null): AuthUserContext {
  if (!user) {
    throw new ApiHttpError(
      401,
      "UNAUTHORIZED",
      "এই কাজটি করতে অনুগ্রহ করে আগে লগইন করুন।",
      "Authentication required."
    );
  }
  return user;
}

export function requirePermission(
  user: AuthUserContext | null,
  permission: string
): AuthUserContext {
  const authed = requireAuth(user);
  if (
    authed.role === "SUPER_ADMIN" ||
    authed.permissions.includes(permission)
  ) {
    return authed;
  }

  throw new ApiHttpError(
    403,
    "FORBIDDEN",
    "এই কাজটি করার অনুমতি আপনার নেই।",
    "Insufficient permissions."
  );
}

export function requireRole(
  user: AuthUserContext | null,
  allowedRoles: readonly RoleCode[]
): AuthUserContext {
  const authed = requireAuth(user);
  if (allowedRoles.includes(authed.role)) {
    return authed;
  }

  throw new ApiHttpError(
    403,
    "FORBIDDEN",
    "এই পাতাটি দেখার বা কাজটি করার অনুমতি আপনার নেই।",
    "Role not permitted."
  );
}
