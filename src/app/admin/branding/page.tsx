import { createClient } from "@/lib/supabase/server";
import { DEFAULT_BRANDING } from "@/lib/defaults";
import type { OperatorBranding } from "@/types/database";
import { BrandingForm } from "@/components/admin/BrandingForm";

export default async function BrandingPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("operator_branding")
    .select("*")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const initial: OperatorBranding = { ...DEFAULT_BRANDING, ...(data ?? {}) };

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-3xl font-semibold text-[#1a2e4a]"
          style={{ fontFamily: "var(--font-playfair), serif" }}
        >
          Marca & WhatsApp
        </h1>
        <p className="mt-1 text-sm text-[#5c4a3d]">White label: cores, logo e número exibidos ao cliente.</p>
      </div>
      <BrandingForm initial={initial} />
    </div>
  );
}
