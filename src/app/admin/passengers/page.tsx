import { createClient } from "@/lib/supabase/server";
import { DEFAULT_BRANDING } from "@/lib/defaults";
import type { OperatorBranding } from "@/types/database";
import { PassengerManifestTool } from "@/components/passengers/PassengerManifestTool";

export default async function PassengersAdminPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("operator_branding")
    .select("*")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const branding: OperatorBranding = { ...DEFAULT_BRANDING, ...(data ?? {}) };

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-3xl font-semibold text-[#1a2e4a]"
          style={{ fontFamily: "var(--font-playfair), serif" }}
        >
          Lista de passageiros
        </h1>
        <p className="mt-1 max-w-prose text-sm text-[#5c4a3d]">
          Feito para uso no celular: poucos passos, campos grandes e PDF com a sua marca.
        </p>
      </div>
      <PassengerManifestTool branding={branding} />
    </div>
  );
}
