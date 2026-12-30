import "server-only";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  isValidSocialCardCode,
  type SocialCardCode,
} from "@/lib/constants/social-cards";

export interface PublicSocialBeneficiary {
  id: string;
  card_type: SocialCardCode;
  ward_number: number;
  ward_name_bn: string | null;
  beneficiary_name_bn: string;
  guardian_name_bn: string | null;
  village_bn: string | null;
  card_number: string | null;
  issued_at: string | null;
}

export interface PublicSocialCardsData {
  status: "ready" | "migration_pending" | "unconfigured";
  beneficiaries: PublicSocialBeneficiary[];
  countsByCard: Record<string, number>;
  countsByWard: Record<number, number>;
}

function isMissingRelationError(err: { code?: string; message?: string } | null) {
  if (!err) return false;
  return (
    err.code === "42P01" ||
    err.code === "PGRST205" ||
    (err.message ?? "").toLowerCase().includes("does not exist") ||
    (err.message ?? "").toLowerCase().includes("schema cache")
  );
}

/**
 * Fetches publicly approved (is_public=true, status='ACTIVE') social safety net
 * card beneficiaries organized ward-by-ward.
 * Strictly omits private_phone and any internal audit columns.
 */
export async function listPublicSocialBeneficiaries(params?: {
  cardType?: string;
  wardNumber?: number;
  q?: string;
}): Promise<PublicSocialCardsData> {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      status: "unconfigured",
      beneficiaries: [],
      countsByCard: {},
      countsByWard: {},
    };
  }

  const admin = createAdminSupabaseClient();

  const { data, error } = await admin
    .from("social_card_beneficiaries")
    .select(
      "id, card_type, beneficiary_name_bn, guardian_name_bn, village_bn, card_number, issued_at, wards(ward_number, name_bn)"
    )
    .eq("is_public", true)
    .eq("status", "ACTIVE")
    .order("beneficiary_name_bn", { ascending: true })
    .limit(2000);

  if (error) {
    if (isMissingRelationError(error)) {
      return {
        status: "migration_pending",
        beneficiaries: [],
        countsByCard: {},
        countsByWard: {},
      };
    }
    return {
      status: "ready",
      beneficiaries: [],
      countsByCard: {},
      countsByWard: {},
    };
  }

  const allRows: PublicSocialBeneficiary[] = (data ?? [])
    .map((row) => {
      const wardObj = Array.isArray(row.wards) ? row.wards[0] : row.wards;
      if (!wardObj || !isValidSocialCardCode(row.card_type)) return null;
      return {
        id: row.id,
        card_type: row.card_type,
        ward_number: wardObj.ward_number,
        ward_name_bn: wardObj.name_bn,
        beneficiary_name_bn: row.beneficiary_name_bn,
        guardian_name_bn: row.guardian_name_bn,
        village_bn: row.village_bn,
        card_number: row.card_number,
        issued_at: row.issued_at,
      } satisfies PublicSocialBeneficiary;
    })
    .filter((item): item is PublicSocialBeneficiary => Boolean(item));

  const countsByCard: Record<string, number> = {};
  const countsByWard: Record<number, number> = {};
  for (const row of allRows) {
    countsByCard[row.card_type] = (countsByCard[row.card_type] ?? 0) + 1;
    countsByWard[row.ward_number] = (countsByWard[row.ward_number] ?? 0) + 1;
  }

  let filtered = allRows;
  if (params?.cardType && isValidSocialCardCode(params.cardType)) {
    filtered = filtered.filter((r) => r.card_type === params.cardType);
  }
  if (params?.wardNumber && params.wardNumber >= 1 && params.wardNumber <= 9) {
    filtered = filtered.filter((r) => r.ward_number === params.wardNumber);
  }
  if (params?.q && params.q.trim()) {
    const term = params.q.trim().toLowerCase();
    filtered = filtered.filter(
      (r) =>
        r.beneficiary_name_bn.toLowerCase().includes(term) ||
        (r.guardian_name_bn ?? "").toLowerCase().includes(term) ||
        (r.village_bn ?? "").toLowerCase().includes(term) ||
        (r.card_number ?? "").toLowerCase().includes(term)
    );
  }

  // Sort cleanly by ward number ascending, then card type, then beneficiary name
  filtered.sort((a, b) => {
    if (a.ward_number !== b.ward_number) return a.ward_number - b.ward_number;
    if (a.card_type !== b.card_type) return a.card_type.localeCompare(b.card_type);
    return a.beneficiary_name_bn.localeCompare(b.beneficiary_name_bn, "bn");
  });

  return {
    status: "ready",
    beneficiaries: filtered,
    countsByCard,
    countsByWard,
  };
}
