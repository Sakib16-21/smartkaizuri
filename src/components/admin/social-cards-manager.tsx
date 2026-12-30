"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, CheckCircle2, AlertCircle } from "lucide-react";
import {
  SOCIAL_CARD_MAP,
  SOCIAL_SAFETY_CARDS,
  type SocialCardCode,
} from "@/lib/constants/social-cards";
import { toBanglaDigits } from "@/lib/utils";
import { Card } from "@/components/ui/primitives";

export interface AdminSocialCardRow {
  id: string;
  card_type: SocialCardCode;
  ward_number: number;
  beneficiary_name_bn: string;
  guardian_name_bn: string | null;
  village_bn: string | null;
  card_number: string | null;
  private_phone: string | null;
  status: "ACTIVE" | "PENDING" | "SUSPENDED";
  is_public: boolean;
}

export function SocialCardsManager({
  wards,
  initialRows,
}: {
  wards: { id: string; ward_number: number }[];
  initialRows: AdminSocialCardRow[];
}) {
  const router = useRouter();
  const [cardType, setCardType] = useState<string>("FAMILY_CARD_2026");
  const [wardId, setWardId] = useState(wards[0]?.id ?? "");
  const [name, setName] = useState("");
  const [guardian, setGuardian] = useState("");
  const [village, setVillage] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [issuedAt, setIssuedAt] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [filterWard, setFilterWard] = useState(0);
  const [filterCard, setFilterCard] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const grouped = useMemo(() => {
    const filtered = initialRows.filter((row) => {
      if (filterWard > 0 && row.ward_number !== filterWard) return false;
      if (filterCard && row.card_type !== filterCard) return false;
      return true;
    });
    const map = new Map<number, AdminSocialCardRow[]>();
    for (const row of filtered) {
      const list = map.get(row.ward_number) ?? [];
      list.push(row);
      map.set(row.ward_number, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a - b);
  }, [initialRows, filterWard, filterCard]);

  async function handleAdd(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/admin/social-cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          card_type: cardType,
          ward_id: wardId,
          beneficiary_name_bn: name,
          guardian_name_bn: guardian,
          village_bn: village,
          card_number: cardNumber,
          private_phone: phone,
          issued_at: issuedAt,
          is_public: isPublic,
          status: "ACTIVE",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json?.error?.message_bn ?? "তথ্য সংরক্ষণ করা যায়নি।",
        });
        return;
      }

      setFeedback({
        type: "success",
        text: `${json.data.beneficiary_name_bn} এর তথ্য তালিকাভুক্ত হয়েছে।`,
      });
      setName("");
      setGuardian("");
      setVillage("");
      setCardNumber("");
      setPhone("");
      setIssuedAt("");
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "নেটওয়ার্ক ত্রুটি হয়েছে। আবার চেষ্টা করুন।",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    setFeedback(null);
    setBusyId(id);
    try {
      const res = await fetch(`/api/v1/admin/social-cards/${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json?.error?.message_bn ?? "মুছে ফেলা যায়নি।",
        });
        return;
      }
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "নেটওয়ার্ক ত্রুটি হয়েছে।",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-start gap-2 rounded-xl border p-3.5 text-sm ${
            feedback.type === "success"
              ? "border-[#a8dbc3] bg-[#e3f5ec] text-[#00523c]"
              : "border-[#f2c6cc] bg-[#fdf2f4] text-[#8f1024]"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <Card>
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#0f2421]">
          <Plus className="h-5 w-5 text-[#16a36e]" />
          <span>নতুন কার্ডধারী যুক্ত করুন</span>
        </h2>
        <form
          onSubmit={handleAdd}
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          <select
            value={cardType}
            onChange={(e) => setCardType(e.target.value)}
            required
            className="min-h-11 rounded-lg border border-[#c5d4ce] bg-white px-3 text-sm"
          >
            {SOCIAL_SAFETY_CARDS.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={wardId}
            onChange={(e) => setWardId(e.target.value)}
            required
            className="min-h-11 rounded-lg border border-[#c5d4ce] bg-white px-3 text-sm"
          >
            {wards.map((w) => (
              <option key={w.id} value={w.id}>
                ওয়ার্ড {toBanglaDigits(w.ward_number)}
              </option>
            ))}
          </select>

          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="কার্ডধারীর পুরো নাম (বাংলায়)"
            className="min-h-11 rounded-lg border border-[#c5d4ce] px-3 text-sm"
          />

          <input
            type="text"
            value={guardian}
            onChange={(e) => setGuardian(e.target.value)}
            placeholder="পিতা / স্বামীর নাম (ঐচ্ছিক)"
            className="min-h-11 rounded-lg border border-[#c5d4ce] px-3 text-sm"
          />

          <input
            type="text"
            value={village}
            onChange={(e) => setVillage(e.target.value)}
            placeholder="গ্রাম / পাড়া"
            className="min-h-11 rounded-lg border border-[#c5d4ce] px-3 text-sm"
          />

          <input
            type="text"
            value={cardNumber}
            onChange={(e) => setCardNumber(e.target.value)}
            placeholder="কার্ড নম্বর (ঐচ্ছিক)"
            className="min-h-11 rounded-lg border border-[#c5d4ce] px-3 text-sm font-mono"
          />

          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="মোবাইল নম্বর (শুধু অফিস, গোপন)"
            className="min-h-11 rounded-lg border border-[#c5d4ce] px-3 text-sm"
          />

          <input
            type="date"
            value={issuedAt}
            onChange={(e) => setIssuedAt(e.target.value)}
            className="min-h-11 rounded-lg border border-[#c5d4ce] px-3 text-sm"
          />

          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-[#0f2421]">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="h-4 w-4 accent-[#16a36e]"
              />
              <span>ওয়েবসাইটে প্রকাশ</span>
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-11 rounded-lg bg-[#006a4e] px-5 text-sm font-bold text-white hover:bg-[#00523c] disabled:opacity-60"
            >
              {submitting ? "হচ্ছে..." : "যুক্ত করুন"}
            </button>
          </div>
        </form>
      </Card>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-2">
        <select
          value={filterCard}
          onChange={(e) => setFilterCard(e.target.value)}
          className="min-h-10 rounded-lg border border-[#c5d4ce] bg-white px-3 text-sm"
        >
          <option value="">সকল কার্ড</option>
          {SOCIAL_SAFETY_CARDS.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={filterWard}
          onChange={(e) => setFilterWard(Number(e.target.value))}
          className="min-h-10 rounded-lg border border-[#c5d4ce] bg-white px-3 text-sm"
        >
          <option value={0}>সকল ওয়ার্ড</option>
          {wards.map((w) => (
            <option key={w.id} value={w.ward_number}>
              ওয়ার্ড {toBanglaDigits(w.ward_number)}
            </option>
          ))}
        </select>
      </div>

      {/* Ward-by-Ward List */}
      {grouped.length === 0 ? (
        <Card className="text-center text-sm text-[#516a65]">
          কোনো কার্ডধারীর তথ্য এখনো যুক্ত করা হয়নি।
        </Card>
      ) : (
        <div className="space-y-4">
          {grouped.map(([wardNumber, rows]) => (
            <Card key={wardNumber} className="space-y-3">
              <h3 className="text-base font-bold text-[#0f6e4c]">
                ওয়ার্ড নং {toBanglaDigits(wardNumber)} ({toBanglaDigits(rows.length)} জন)
              </h3>
              <div className="divide-y divide-[#dceae4]">
                {rows.map((row) => (
                  <div
                    key={row.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-sm"
                  >
                    <div>
                      <span className="font-bold text-[#0f2421]">
                        {row.beneficiary_name_bn}
                      </span>
                      <span className="ml-2 rounded-full bg-[#e7f7f0] px-2 py-0.5 text-xs font-semibold text-[#0f6e4c]">
                        {SOCIAL_CARD_MAP[row.card_type]?.shortName ?? row.card_type}
                      </span>
                      <p className="text-xs text-[#516a65]">
                        {row.guardian_name_bn
                          ? `পিতা/স্বামী: ${row.guardian_name_bn} • `
                          : ""}
                        {row.village_bn ? `গ্রাম: ${row.village_bn} • ` : ""}
                        {row.card_number ? `কার্ড: ${row.card_number} • ` : ""}
                        {row.private_phone ? `ফোন (গোপন): ${row.private_phone}` : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busyId === row.id}
                      onClick={() => handleDelete(row.id)}
                      aria-label="মুছে ফেলুন"
                      className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#f2c6cc] bg-[#fdf2f4] px-2.5 text-xs font-semibold text-[#c8102e] hover:opacity-90 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>মুছুন</span>
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
