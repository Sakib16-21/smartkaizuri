import { redirect } from "next/navigation";
import { Lightbulb, ShieldAlert } from "lucide-react";
import { getRequestAuth } from "@/lib/auth/session";
import { formatBanglaDateTime } from "@/lib/utils";
import { Card } from "@/components/ui/primitives";
import { BlockIpButton } from "@/components/admin/block-ip-button";

export const dynamic = "force-dynamic";

const CATEGORY_LABELS: Record<string, string> = {
  NEW_FEATURE: "নতুন সুবিধা",
  INFORMATION: "নতুন তথ্য/আপডেট",
  DESIGN: "ডিজাইন ও পড়ার সুবিধা",
  MOBILE_EXPERIENCE: "মোবাইল অভিজ্ঞতা",
  BUG_FIX: "ভুল বা সমস্যা",
  OTHER: "অন্যান্য",
};

interface SuggestionRow {
  id: string;
  suggester_name: string | null;
  category: string;
  title: string;
  suggestion_text: string;
  status: string;
  created_at: string;
  ip_address?: string | null;
  country?: string | null;
  region?: string | null;
  city?: string | null;
  user_agent?: string | null;
}

export default async function AdminSuggestionsPage() {
  const { user, supabase } = await getRequestAuth();
  if (!user) redirect("/login?next=/admin/suggestions");
  if (!["SUPER_ADMIN", "CHAIRMAN", "SECRETARY"].includes(user.role)) {
    redirect("/admin");
  }

  const isSuperAdmin = user.role === "SUPER_ADMIN";
  const columns = isSuperAdmin
    ? "id, suggester_name, category, title, suggestion_text, status, created_at, ip_address, country, region, city, user_agent"
    : "id, suggester_name, category, title, suggestion_text, status, created_at";

  const { data: items } = await supabase
    .from("website_suggestions")
    .select(columns)
    .order("created_at", { ascending: false })
    .limit(100);

  const rows = (items ?? []) as unknown as SuggestionRow[];

  return (
    <div className="space-y-5">
      <h1 className="flex items-center gap-2 text-2xl font-bold text-[#0f2421]">
        <Lightbulb className="h-6 w-6 text-[#16a36e]" />
        <span>নাগরিকদের ওয়েবসাইট পরামর্শ</span>
      </h1>

      {rows.length === 0 ? (
        <Card className="text-center text-[#516a65]">
          এখনো কোনো পরামর্শ জমা পড়েনি।
        </Card>
      ) : (
        <div className="space-y-3">
          {rows.map((item) => {
            const loc = [item.city, item.region, item.country]
              .filter(Boolean)
              .join(", ");
            return (
              <Card key={item.id} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#e7f7f0] px-3 py-0.5 text-xs font-semibold text-[#0f6e4c]">
                    {CATEGORY_LABELS[item.category] ?? "অন্যান্য"}
                  </span>
                  <span className="text-xs text-[#516a65]">
                    {formatBanglaDateTime(item.created_at)}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-[#0f2421]">{item.title}</h2>
                <p className="whitespace-pre-line text-sm text-[#31443d]">
                  {item.suggestion_text}
                </p>
                <p className="text-xs text-[#516a65]">
                  প্রেরক: {item.suggester_name || "নাম প্রকাশ করা হয়নি"}
                </p>

                {/* Technical anti-abuse metadata shown ONLY to SUPER_ADMIN */}
                {isSuperAdmin && (item.ip_address || item.user_agent || loc) && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dceae4] bg-[#f5faf8] px-3.5 py-2.5 text-xs text-[#4b5e57]">
                    <div className="space-y-0.5">
                      <p className="flex items-center gap-1.5 font-semibold text-[#0f2421]">
                        <ShieldAlert className="h-3.5 w-3.5 text-[#0f6e4c]" />
                        <span>নিরাপত্তা তথ্য (শুধু অ্যাডমিন)</span>
                      </p>
                      <p className="font-mono">
                        IP: {item.ip_address ?? "অজানা"}
                        {loc ? ` · অবস্থান: ${loc}` : ""}
                      </p>
                      {item.user_agent && (
                        <p className="max-w-xl truncate" title={item.user_agent}>
                          ডিভাইস: {item.user_agent}
                        </p>
                      )}
                    </div>
                    {item.ip_address && <BlockIpButton ipAddress={item.ip_address} />}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
