"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LogOut } from "lucide-react";

export function SignOutButton() {
  const router = useRouter();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={signOut}
      className="inline-flex items-center gap-2 rounded-full border border-[#1a2e4a22] bg-white/70 px-4 py-2 text-sm font-medium text-[#1a2e4a] transition hover:bg-white"
    >
      <LogOut className="h-4 w-4" />
      Sair
    </button>
  );
}
