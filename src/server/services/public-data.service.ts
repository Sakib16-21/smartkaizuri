import "server-only";
import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  FALLBACK_AVAILABILITY,
  FALLBACK_EMERGENCY_CONTACTS,
  FALLBACK_NOTICES,
  FALLBACK_PROJECTS,
  FALLBACK_SERVICES,
  FALLBACK_WARDS,
  type PublicAvailabilityItem,
  type PublicEmergencyContact,
  type PublicNotice,
  type PublicProject,
  type PublicService,
  type PublicWard,
} from "./fallback-data";

/**
 * Anonymous read-only client suitable for public Server Components & API routes.
 * Respects all PostgreSQL RLS policies strictly.
 */
function getAnonClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function listPublicNotices(params?: {
  category?: string;
  q?: string;
  important?: boolean;
  archived?: boolean;
  limit?: number;
  page?: number;
}): Promise<{ items: PublicNotice[]; total: number; isFallback: boolean }> {
  const limit = Math.min(Math.max(params?.limit ?? 20, 1), 50);
  const page = Math.max(params?.page ?? 1, 1);

  if (!isSupabaseConfigured()) {
    let rows = [...FALLBACK_NOTICES];
    if (params?.category) rows = rows.filter((n) => n.category === params.category);
    if (params?.important) rows = rows.filter((n) => n.is_important);
    if (params?.q) {
      const term = params.q.toLowerCase();
      rows = rows.filter(
        (n) =>
          n.title_bn.toLowerCase().includes(term) ||
          (n.summary_bn ?? "").toLowerCase().includes(term)
      );
    }
    const start = (page - 1) * limit;
    return {
      items: rows.slice(start, start + limit),
      total: rows.length,
      isFallback: true,
    };
  }

  const supabase = getAnonClient();
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from("notices")
    .select(
      "id, title_bn, title_en, summary_bn, body_bn, category, status, is_important, published_at, expires_at, is_placeholder, notice_attachments(id, file_name, storage_path, mime_type, file_size_bytes)",
      { count: "exact" }
    )
    .eq("status", "PUBLISHED")
    .is("deleted_at", null)
    .order("is_important", { ascending: false })
    .order("published_at", { ascending: false })
    .range(from, to);

  if (params?.category) query = query.eq("category", params.category);
  if (params?.important) query = query.eq("is_important", true);
  if (params?.archived) {
    query = query.lt("expires_at", new Date().toISOString());
  } else {
    query = query.or(`expires_at.is.null,expires_at.gte.${new Date().toISOString()}`);
  }
  if (params?.q) {
    const safeQ = params.q.replace(/[%,()]/g, "").trim();
    if (safeQ) {
      query = query.or(`title_bn.ilike.%${safeQ}%,summary_bn.ilike.%${safeQ}%`);
    }
  }

  const { data, count, error } = await query;
  if (error || !data) {
    return { items: [], total: 0, isFallback: false };
  }

  const items: PublicNotice[] = data.map((row) => ({
    ...row,
    attachments: (row as { notice_attachments?: PublicNotice["attachments"] }).notice_attachments ?? [],
  }));

  return { items, total: count ?? items.length, isFallback: false };
}

export async function getPublicNoticeById(id: string): Promise<PublicNotice | null> {
  if (!isSupabaseConfigured()) {
    return FALLBACK_NOTICES.find((n) => n.id === id) ?? null;
  }

  const supabase = getAnonClient();
  const { data, error } = await supabase
    .from("notices")
    .select(
      "id, title_bn, title_en, summary_bn, body_bn, category, status, is_important, published_at, expires_at, is_placeholder, notice_attachments(id, file_name, storage_path, mime_type, file_size_bytes)"
    )
    .eq("id", id)
    .eq("status", "PUBLISHED")
    .is("deleted_at", null)
    .maybeSingle();

  if (error || !data) return null;
  return {
    ...data,
    attachments: (data as { notice_attachments?: PublicNotice["attachments"] }).notice_attachments ?? [],
  };
}

export async function listPublicAvailability(): Promise<{
  items: PublicAvailabilityItem[];
  isFallback: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { items: FALLBACK_AVAILABILITY, isFallback: true };
  }

  const supabase = getAnonClient();
  const { data, error } = await supabase
    .from("availability")
    .select(
      "id, representative_id, status, status_note_bn, expected_return_at, updated_at, representative:public_representatives(id, role_type, name_bn, designation_bn, ward_id, public_phone, photo_path, is_placeholder)"
    );

  if (error || !data) {
    return { items: [], isFallback: false };
  }

  const items: PublicAvailabilityItem[] = data
    .map((row) => {
      const rep = Array.isArray(row.representative)
        ? row.representative[0]
        : row.representative;
      if (!rep) return null;
      return {
        id: row.id,
        representative_id: row.representative_id,
        status: row.status,
        status_note_bn: row.status_note_bn,
        expected_return_at: row.expected_return_at,
        updated_at: row.updated_at,
        representative: rep,
      } as PublicAvailabilityItem;
    })
    .filter((item): item is PublicAvailabilityItem => Boolean(item));

  return { items, isFallback: false };
}

export async function listPublicServices(params?: {
  q?: string;
  category?: string;
}): Promise<{ items: PublicService[]; isFallback: boolean }> {
  if (!isSupabaseConfigured()) {
    let rows = [...FALLBACK_SERVICES];
    if (params?.q) {
      const term = params.q.toLowerCase();
      rows = rows.filter(
        (s) =>
          s.name_bn.toLowerCase().includes(term) ||
          (s.short_desc_bn ?? "").toLowerCase().includes(term)
      );
    }
    return { items: rows, isFallback: true };
  }

  const supabase = getAnonClient();
  let query = supabase
    .from("services")
    .select(
      "id, category_id, slug, name_bn, name_en, short_desc_bn, description_bn, eligibility_bn, required_docs_bn, official_fee_bdt, fee_note_bn, fee_is_verified, processing_time_bn, processing_is_verified, application_procedure_bn, responsible_office_bn, contact_info_bn, supports_online_application, is_placeholder, service_categories(slug, name_bn)"
    )
    .eq("is_active", true)
    .is("deleted_at", null)
    .order("display_order", { ascending: true });

  if (params?.q) {
    const safeQ = params.q.replace(/[%,()]/g, "").trim();
    if (safeQ) query = query.ilike("name_bn", `%${safeQ}%`);
  }

  const { data, error } = await query;
  if (error || !data) return { items: [], isFallback: false };

  const items: PublicService[] = data
    .filter((row) => {
      if (!params?.category) return true;
      const cat = (row as { service_categories?: { slug?: string } | { slug?: string }[] | null })
        .service_categories;
      const slug = Array.isArray(cat) ? cat[0]?.slug : cat?.slug;
      return slug === params.category;
    })
    .map((row) => {
      const cat = (row as { service_categories?: { name_bn?: string } | { name_bn?: string }[] | null })
        .service_categories;
      const categoryNameBn = Array.isArray(cat) ? cat[0]?.name_bn : cat?.name_bn;
      return {
        ...row,
        category_name_bn: categoryNameBn,
        required_docs_bn: Array.isArray(row.required_docs_bn)
          ? (row.required_docs_bn as string[])
          : [],
      } as PublicService;
    });

  return { items, isFallback: false };
}

export async function getPublicServiceBySlug(
  slug: string
): Promise<PublicService | null> {
  if (!isSupabaseConfigured()) {
    return FALLBACK_SERVICES.find((s) => s.slug === slug) ?? null;
  }

  const supabase = getAnonClient();
  const { data, error } = await supabase
    .from("services")
    .select(
      "id, category_id, slug, name_bn, name_en, short_desc_bn, description_bn, eligibility_bn, required_docs_bn, official_fee_bdt, fee_note_bn, fee_is_verified, processing_time_bn, processing_is_verified, application_procedure_bn, responsible_office_bn, contact_info_bn, supports_online_application, is_placeholder, service_categories(name_bn)"
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .is("deleted_at", null)
    .maybeSingle();

  if (error || !data) return null;
  const cat = (data as { service_categories?: { name_bn?: string } | { name_bn?: string }[] | null })
    .service_categories;
  return {
    ...data,
    category_name_bn: Array.isArray(cat) ? cat[0]?.name_bn : cat?.name_bn,
    required_docs_bn: Array.isArray(data.required_docs_bn)
      ? (data.required_docs_bn as string[])
      : [],
  } as PublicService;
}

export async function listPublicWards(): Promise<{
  items: PublicWard[];
  isFallback: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { items: FALLBACK_WARDS, isFallback: true };
  }

  const supabase = getAnonClient();
  const { data, error } = await supabase
    .from("wards")
    .select("id, ward_number, name_bn, name_en, boundary_note_bn")
    .eq("is_active", true)
    .is("deleted_at", null)
    .order("ward_number", { ascending: true });

  if (error || !data) return { items: [], isFallback: false };
  return { items: data, isFallback: false };
}

export async function getPublicWardDetail(wardNumber: number) {
  if (!isSupabaseConfigured()) {
    const ward = FALLBACK_WARDS.find((w) => w.ward_number === wardNumber);
    if (!ward) return null;
    return {
      ward,
      representatives: [],
      villages: [],
      institutions: [],
      projects: [],
      isFallback: true,
    };
  }

  const supabase = getAnonClient();
  const { data: ward } = await supabase
    .from("wards")
    .select("id, ward_number, name_bn, name_en, boundary_note_bn")
    .eq("ward_number", wardNumber)
    .eq("is_active", true)
    .is("deleted_at", null)
    .maybeSingle();

  if (!ward) return null;

  const [repsRes, villagesRes, instRes, projRes] = await Promise.all([
    supabase
      .from("public_representatives")
      .select("id, name_bn, designation_bn, role_type, public_phone, photo_path, is_placeholder")
      .eq("ward_id", ward.id)
      .order("display_order", { ascending: true }),
    supabase
      .from("villages")
      .select("id, name_bn, name_en, is_verified, is_placeholder")
      .eq("ward_id", ward.id)
      .is("deleted_at", null),
    supabase
      .from("institutions")
      .select("id, type, name_bn, note_bn, is_verified, is_placeholder")
      .eq("ward_id", ward.id)
      .is("deleted_at", null),
    supabase
      .from("public_development_projects")
      .select(
        "id, title_bn, category, ward_id, description_bn, budget_bdt, budget_is_verified, budget_approved_for_public, funding_source_bn, status, progress_percent, start_date, expected_completion_date, actual_completion_date, is_placeholder"
      )
      .eq("ward_id", ward.id)
      .order("created_at", { ascending: false }),
  ]);

  return {
    ward,
    representatives: repsRes.data ?? [],
    villages: villagesRes.data ?? [],
    institutions: instRes.data ?? [],
    projects: (projRes.data ?? []) as PublicProject[],
    isFallback: false,
  };
}

export async function listPublicProjects(params?: {
  status?: string;
  wardId?: string;
  category?: string;
}): Promise<{ items: PublicProject[]; isFallback: boolean }> {
  if (!isSupabaseConfigured()) {
    let rows = [...FALLBACK_PROJECTS];
    if (params?.status) rows = rows.filter((p) => p.status === params.status);
    if (params?.category) rows = rows.filter((p) => p.category === params.category);
    return { items: rows, isFallback: true };
  }

  const supabase = getAnonClient();
  // Uses public_development_projects view so unverified/unapproved budgets are ALWAYS NULL.
  let query = supabase
    .from("public_development_projects")
    .select(
      "id, title_bn, category, ward_id, description_bn, budget_bdt, budget_is_verified, budget_approved_for_public, funding_source_bn, status, progress_percent, start_date, expected_completion_date, actual_completion_date, is_placeholder"
    )
    .order("created_at", { ascending: false });

  if (params?.status) query = query.eq("status", params.status);
  if (params?.wardId) query = query.eq("ward_id", params.wardId);
  if (params?.category) query = query.eq("category", params.category);

  const { data, error } = await query;
  if (error || !data) return { items: [], isFallback: false };
  return { items: data as PublicProject[], isFallback: false };
}

export async function getPublicProjectById(id: string): Promise<PublicProject | null> {
  if (!isSupabaseConfigured()) {
    return FALLBACK_PROJECTS.find((p) => p.id === id) ?? null;
  }

  const supabase = getAnonClient();
  const { data, error } = await supabase
    .from("public_development_projects")
    .select(
      "id, title_bn, category, ward_id, description_bn, budget_bdt, budget_is_verified, budget_approved_for_public, funding_source_bn, status, progress_percent, start_date, expected_completion_date, actual_completion_date, is_placeholder"
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return data as PublicProject;
}

export async function listPublicEmergencyContacts(): Promise<{
  items: PublicEmergencyContact[];
  isFallback: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { items: FALLBACK_EMERGENCY_CONTACTS, isFallback: true };
  }

  const supabase = getAnonClient();
  const { data, error } = await supabase
    .from("emergency_contacts")
    .select("id, category, title_bn, title_en, phone, alternate_phone, note_bn, is_verified")
    .eq("is_public", true)
    .eq("is_verified", true)
    .order("display_order", { ascending: true });

  if (error || !data) return { items: [], isFallback: false };
  return { items: data, isFallback: false };
}
