"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();

  async function handleLogout() {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className={
        className ??
        "inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#c5d4ce] bg-white px-3.5 text-sm font-semibold text-[#8f1024] hover:bg-[#fdf2f4]"
      }
    >
      <LogOut className="h-4 w-4" aria-hidden="true" />
      <span>লগআউট</span>
    </button>
  );
}
