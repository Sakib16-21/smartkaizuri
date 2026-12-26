"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Mail } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { forgotPasswordSchema } from "@/lib/validation/auth";
import { bn } from "@/lib/i18n/bn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, Label } from "@/components/ui/primitives";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setSent(false);

    if (!isSupabaseConfigured()) {
      setErrorMsg(bn.auth.configMissing);
      return;
    }

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? bn.errors.validationFailed);
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(
        parsed.data.email,
        {
          redirectTo: `${window.location.origin}/auth/callback?next=/citizen`,
        }
      );
      if (error) {
        setErrorMsg(bn.auth.genericError);
        return;
      }
      setSent(true);
    } catch {
      setErrorMsg(bn.auth.genericError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <h1 className="text-2xl font-bold text-[#14211d]">
        {bn.auth.forgotTitle}
      </h1>
      <p className="mt-2 text-sm text-[#52635d]">{bn.auth.forgotSubtitle}</p>

      {errorMsg && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-[#f2c6cc] bg-[#fdf2f4] p-3 text-sm text-[#8f1024]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {sent && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2 rounded-lg border border-[#b9decb] bg-[#eef6f2] p-3 text-sm text-[#00523c]"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{bn.auth.resetSent}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="email">{bn.auth.emailLabel}</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            placeholder={bn.auth.emailPlaceholder}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          <Mail className="h-5 w-5" />
          <span>{loading ? bn.common.loading : bn.auth.resetButton}</span>
        </Button>
      </form>

      <p className="mt-6 text-center text-sm">
        <Link
          href="/login"
          className="font-semibold text-[#006a4e] hover:underline"
        >
          ← লগইন পাতায় ফিরে যান
        </Link>
      </p>
    </Card>
  );
}
