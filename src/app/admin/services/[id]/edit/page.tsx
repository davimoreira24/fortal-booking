import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Service } from "@/types/database";
import { ServiceForm } from "@/components/admin/ServiceForm";

type Props = { params: Promise<{ id: string }> };

export default async function EditServicePage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("services").select("*").eq("id", id).maybeSingle();
  const service = data as Service | null;
  if (!service) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-3xl font-semibold text-[#1a2e4a]"
          style={{ fontFamily: "var(--font-playfair), serif" }}
        >
          Editar passeio
        </h1>
        <p className="mt-1 text-sm text-[#5c4a3d]">{service.name}</p>
      </div>
      <ServiceForm initial={service} />
    </div>
  );
}
