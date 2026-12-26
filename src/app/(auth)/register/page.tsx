"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, UserPlus } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { registerSchema } from "@/lib/validation/auth";
import { bn } from "@/lib/i18n/bn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, Label } from "@/components/ui/primitives";

export default function RegisterPage() {
  const [fullNameBn, setFullNameBn] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!isSupabaseConfigured()) {
      setErrorMsg(bn.auth.configMissing);
      return;
    }

    const parsed = registerSchema.safeParse({
      fullNameBn,
      email,
      phone,
      password,
      confirmPassword,
    });

    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? bn.errors.validationFailed);
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          // NOTE: Role is NEVER sent by client; DB trigger always enforces CITIZEN.
          data: {
            full_name_bn: parsed.data.fullNameBn,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/citizen`,
        },
      });

      if (error) {
        setErrorMsg(
          error.message.toLowerCase().includes("already registered")
            ? "এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা আছে। অনুগ্রহ করে লগইন করুন।"
            : bn.auth.genericError
        );
        return;
      }

      setSuccessMsg(
        "আপনার নিবন্ধন সম্পন্ন হয়েছে! যদি ইমেইল নিশ্চিতকরণ চালু থাকে, তবে আপনার ইমেইল চেক করুন অথবা এখনই লগইন করুন।"
      );
      setPassword("");
      setConfirmPassword("");
    } catch {
      setErrorMsg(bn.auth.genericError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <h1 className="text-2xl font-bold text-[#14211d]">
        {bn.auth.registerTitle}
      </h1>
      <p className="mt-2 text-sm text-[#52635d]">{bn.auth.registerSubtitle}</p>

      {errorMsg && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-[#f2c6cc] bg-[#fdf2f4] p-3 text-sm text-[#8f1024]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2 rounded-lg border border-[#b9decb] bg-[#eef6f2] p-3 text-sm text-[#00523c]"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="fullNameBn">{bn.auth.fullNameLabel}</Label>
          <Input
            id="fullNameBn"
            required
            placeholder={bn.auth.fullNamePlaceholder}
            value={fullNameBn}
            onChange={(e) => setFullNameBn(e.target.value)}
          />
        </div>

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

        <div className="space-y-1.5">
          <Label htmlFor="phone">{bn.auth.phoneLabel}</Label>
          <Input
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder={bn.auth.phonePlaceholder}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">{bn.auth.passwordLabel}</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            placeholder={bn.auth.passwordPlaceholder}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword">{bn.auth.confirmPasswordLabel}</Label>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            placeholder="পাসওয়ার্ড পুনরায় লিখুন"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          <UserPlus className="h-5 w-5" />
          <span>{loading ? bn.common.loading : bn.auth.registerButton}</span>
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[#52635d]">
        {bn.auth.haveAccount}{" "}
        <Link
          href="/login"
          className="font-semibold text-[#006a4e] hover:underline"
        >
          {bn.nav.login}
        </Link>
      </p>
    </Card>
  );
}
