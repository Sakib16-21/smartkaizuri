"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, LogIn } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { loginSchema } from "@/lib/validation/auth";
import { bn } from "@/lib/i18n/bn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, Label } from "@/components/ui/primitives";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/citizen";
  const safeNext =
    nextPath.startsWith("/") && !nextPath.startsWith("//")
      ? nextPath
      : "/citizen";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(
    searchParams.get("error") === "auth_callback"
      ? "লগইন যাচাই করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
      : null
  );
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    if (!isSupabaseConfigured()) {
      setErrorMsg(bn.auth.configMissing);
      return;
    }

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const firstErr =
        parsed.error.issues[0]?.message ?? bn.errors.validationFailed;
      setErrorMsg(firstErr);
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (error) {
        setErrorMsg(bn.auth.invalidCredentials);
        return;
      }

      // Check role from authoritative /api/v1/auth/me endpoint for redirect convenience only.
      const res = await fetch("/api/v1/auth/me", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        const role = json?.data?.role as string | undefined;
        if (
          role &&
          role !== "CITIZEN" &&
          (safeNext === "/citizen" || safeNext === "/")
        ) {
          router.push("/admin");
          router.refresh();
          return;
        }
      }

      router.push(safeNext);
      router.refresh();
    } catch {
      setErrorMsg(bn.auth.genericError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <h1 className="text-2xl font-bold text-[#14211d]">
        {bn.auth.loginTitle}
      </h1>
      <p className="mt-2 text-sm text-[#52635d]">{bn.auth.loginSubtitle}</p>

      {errorMsg && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-[#f2c6cc] bg-[#fdf2f4] p-3 text-sm text-[#8f1024]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{errorMsg}</span>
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

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">{bn.auth.passwordLabel}</Label>
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-[#006a4e] hover:underline"
            >
              {bn.auth.forgotLink}
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder={bn.auth.passwordPlaceholder}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          <LogIn className="h-5 w-5" />
          <span>{loading ? bn.common.loading : bn.auth.loginButton}</span>
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[#52635d]">
        {bn.auth.noAccount}{" "}
        <Link
          href="/register"
          className="font-semibold text-[#006a4e] hover:underline"
        >
          {bn.nav.register}
        </Link>
      </p>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <Card className="text-center text-sm text-[#52635d]">
          {bn.common.loading}
        </Card>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
