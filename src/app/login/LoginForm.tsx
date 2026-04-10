"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Anchor, Loader2 } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const supabase = createClient();
    const { error: signError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (signError) {
      setError(signError.message);
      return;
    }
    router.replace(redirect);
    router.refresh();
  }

  return (
    <div className="flex min-h-full flex-1 items-center justify-center bg-[#f6f1e8] px-4 py-16">
      <div className="w-full max-w-md rounded-[1.75rem] border border-[#1a2e4a18] bg-white/80 p-8 shadow-[0_28px_80px_-32px_rgba(26,46,74,0.55)] backdrop-blur-md">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1a2e4a] text-white shadow-lg">
            <Anchor className="h-7 w-7" strokeWidth={1.25} />
          </div>
          <h1
            className="text-2xl font-semibold text-[#1a2e4a]"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            FortalBooking
          </h1>
          <p className="text-sm text-[#5c4a3d]">Acesso do operador</p>
        </div>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm font-medium text-[#1a2e4a]">
            E-mail
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-xl border border-[#1a2e4a22] bg-white px-4 py-3 text-base outline-none ring-[#c45c3e] transition focus:ring-2"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-[#1a2e4a]">
            Senha
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-xl border border-[#1a2e4a22] bg-white px-4 py-3 text-base outline-none ring-[#c45c3e] transition focus:ring-2"
            />
          </label>
          {error ? (
            <p className="rounded-lg bg-[#c45c3e14] px-3 py-2 text-sm text-[#8b3a2a]">{error}</p>
          ) : null}
          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1a2e4a] py-3.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Entrar
          </button>
        </form>
      </div>
    </div>
  );
}
