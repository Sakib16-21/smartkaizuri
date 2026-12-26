import { apiSuccess } from "@/lib/api/response";

export async function GET() {
  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  return apiSuccess({
    status: "ok",
    service: "Smart Kaijuri Digital Union Parishad API",
    version: "v1",
    defaultLocale: "bn",
    supabaseConfigured,
    timestamp: new Date().toISOString(),
  });
}
