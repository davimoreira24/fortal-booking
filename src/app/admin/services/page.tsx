import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Service } from "@/types/database";
import { formatBRLFromCents } from "@/lib/format";
import { tourTypeLabel } from "@/lib/tour-labels";
import { Plus } from "lucide-react";

export default async function AdminServicesPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("services").select("*").order("tour_date", { ascending: false });
  const services = (data as Service[] | null) ?? [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            className="text-3xl font-semibold text-[#1a2e4a]"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            Passeios
          </h1>
          <p className="mt-1 text-sm text-[#5c4a3d]">Visível no site apenas se estiver ativo.</p>
        </div>
        <Link
          href="/admin/services/new"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1a2e4a] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          Novo passeio
        </Link>
      </div>
      {services.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#1a2e4a22] bg-white/60 p-10 text-center text-[#5c4a3d]">
          Nenhum passeio ainda.{" "}
          <Link href="/admin/services/new" className="font-semibold text-[#b85c38] underline">
            Cadastre o primeiro
          </Link>
          .
        </p>
      ) : (
        <ul className="space-y-3">
          {services.map((s) => {
            const d = new Date(s.tour_date + "T12:00:00").toLocaleDateString("pt-BR");
            return (
              <li key={s.id}>
                <Link
                  href={`/admin/services/${s.id}/edit`}
                  className="flex flex-col gap-2 rounded-2xl border border-[#1a2e4a10] bg-white p-4 transition hover:border-[#c45c3e44] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium text-[#1a2e4a]">{s.name}</p>
                    <p className="text-sm text-[#5c4a3d]">
                      {s.destination} · {d} · {tourTypeLabel(s.tour_type)} ·{" "}
                      {formatBRLFromCents(s.price_cents)}
                    </p>
                  </div>
                  <span
                    className={`self-start rounded-full px-3 py-1 text-xs font-semibold sm:self-center ${
                      s.active ? "bg-emerald-100 text-emerald-800" : "bg-stone-200 text-stone-700"
                    }`}
                  >
                    {s.active ? "Ativo" : "Inativo"}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
