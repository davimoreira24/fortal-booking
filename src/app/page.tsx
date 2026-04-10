import Link from "next/link";
import { Compass, Anchor } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_BRANDING } from "@/lib/defaults";
import { brandingStyleVars } from "@/lib/branding-css";
import type { OperatorBranding, Service } from "@/types/database";
import { TourCard } from "@/components/landing/TourCard";
import Image from "next/image";

async function loadData(): Promise<{ branding: OperatorBranding; services: Service[] }> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return { branding: DEFAULT_BRANDING, services: [] };
  }
  try {
    const supabase = await createClient();
    const { data: brandRows } = await supabase
      .from("operator_branding")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(1);
    const branding: OperatorBranding = {
      ...DEFAULT_BRANDING,
      ...(brandRows?.[0] as Partial<OperatorBranding> | undefined),
    };

    const { data: svc } = await supabase
      .from("services")
      .select("*")
      .eq("active", true)
      .order("tour_date", { ascending: true });

    return { branding, services: (svc as Service[] | null) ?? [] };
  } catch {
    return { branding: DEFAULT_BRANDING, services: [] };
  }
}

export default async function HomePage() {
  const { branding, services } = await loadData();
  const style = brandingStyleVars(branding);

  return (
    <div className="min-h-full flex-1" style={style}>
      <header className="relative isolate overflow-hidden">
        <div
          className="pointer-events-none absolute -left-[20%] top-0 h-[520px] w-[70%] rounded-full opacity-[0.35] blur-3xl"
          style={{ background: `radial-gradient(circle, ${branding.secondary_color}, transparent 65%)` }}
        />
        <div
          className="pointer-events-none absolute -right-[10%] bottom-0 h-[420px] w-[55%] rounded-full opacity-25 blur-3xl"
          style={{ background: `radial-gradient(circle, ${branding.accent_color}, transparent 70%)` }}
        />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-12 px-5 pb-16 pt-10 md:flex-row md:items-end md:justify-between md:pb-24 md:pt-16">
          <div className="max-w-xl md:max-w-2xl">
            <p
              className="mb-4 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[color-mix(in_srgb,var(--brand-primary)_75%,#333)]"
              style={{
                borderColor: `color-mix(in srgb, ${branding.primary_color} 22%, transparent)`,
                background: `color-mix(in srgb, ${branding.secondary_color} 35%, white)`,
              }}
            >
              <Compass className="h-3.5 w-3.5" style={{ color: branding.accent_color }} />
              Experiências no Nordeste
            </p>
            <h1
              className="text-[clamp(2.25rem,6vw,3.75rem)] font-semibold leading-[1.08] text-[var(--brand-primary)]"
              style={{ fontFamily: "var(--font-playfair), serif" }}
            >
              {branding.tagline ?? "Descubra o melhor do Ceará"}
            </h1>
            <p className="mt-6 max-w-prose text-base leading-relaxed text-[color-mix(in_srgb,var(--brand-primary)_62%,#4a3728)] md:text-lg">
              Roteiros pensados com calma, atenção aos detalhes e o calor da nossa gente. Do litoral ao
              upland, cada saída é um convite para ver o Ceará com outros olhos — sem pressa, com charme.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={
                  branding.whatsapp_e164
                    ? `https://wa.me/${branding.whatsapp_e164.replace(/\D/g, "")}?text=${encodeURIComponent("Olá! Gostaria de saber mais sobre os passeios.")}`
                    : "#"
                }
                className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white shadow-xl transition hover:brightness-110"
                style={{
                  backgroundColor: branding.accent_color,
                  boxShadow: `0 18px 40px -12px color-mix(in srgb, ${branding.accent_color} 65%, transparent)`,
                }}
              >
                <Anchor className="h-4 w-4" />
                Falar com o operador
              </a>
              <Link
                href="/#catalogo"
                className="text-sm font-semibold underline decoration-2 underline-offset-4 transition hover:opacity-80"
                style={{ color: branding.primary_color }}
              >
                Ver catálogo
              </Link>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md shrink-0 md:mx-0">
            <div
              className="absolute -inset-3 rounded-[2rem] opacity-40 blur-2xl"
              style={{
                background: `linear-gradient(135deg, ${branding.secondary_color}, ${branding.accent_color})`,
              }}
            />
            <div className="relative overflow-hidden rounded-[1.75rem] border border-white/60 bg-white/40 shadow-2xl backdrop-blur-md">
              {branding.logo_url ? (
                <div className="relative aspect-[4/3] w-full bg-[var(--brand-secondary)]/40">
                  <Image
                    src={branding.logo_url}
                    alt={branding.company_name}
                    fill
                    className="object-contain p-8"
                    priority
                  />
                </div>
              ) : (
                <div
                  className="flex aspect-[4/3] flex-col items-center justify-center gap-2 p-10 text-center"
                  style={{
                    background: `linear-gradient(160deg, color-mix(in srgb, ${branding.secondary_color} 55%, white), white)`,
                  }}
                >
                  <Anchor className="h-14 w-14" style={{ color: branding.primary_color }} strokeWidth={1} />
                  <p
                    className="text-lg font-medium text-[var(--brand-primary)]"
                    style={{ fontFamily: "var(--font-playfair), serif" }}
                  >
                    {branding.company_name}
                  </p>
                  <p className="text-sm text-[color-mix(in_srgb,var(--brand-primary)_55%,#333)]">
                    Passeios sob medida · Fortaleza e redondezas
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <section id="catalogo" className="mx-auto max-w-6xl scroll-mt-24 px-5 pb-20 md:pb-28">
        <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h2
              className="text-3xl font-semibold text-[var(--brand-primary)] md:text-4xl"
              style={{ fontFamily: "var(--font-playfair), serif" }}
            >
              Catálogo em curadoria
            </h2>
            <p className="mt-2 max-w-xl text-[color-mix(in_srgb,var(--brand-primary)_60%,#333)]">
              Cada card é uma viagem sugerida. Toque no WhatsApp e feche direto com quem organiza o embarque.
            </p>
          </div>
          <p className="text-sm font-medium text-[color-mix(in_srgb,var(--brand-primary)_45%,#555)]">
            {services.length} experiência{services.length === 1 ? "" : "s"} ativa
            {services.length === 1 ? "" : "s"}
          </p>
        </div>

        {services.length === 0 ? (
          <div
            className="rounded-2xl border border-dashed p-12 text-center"
            style={{
              borderColor: `color-mix(in srgb, ${branding.primary_color} 25%, transparent)`,
              background: `color-mix(in srgb, ${branding.secondary_color} 22%, white)`,
            }}
          >
            <p className="text-[var(--brand-primary)]">
              Em breve novos roteiros. Volte mais tarde ou chame o operador no WhatsApp.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
            {services.map((s) => (
              <TourCard key={s.id} service={s} branding={branding} />
            ))}
          </div>
        )}
      </section>

      <footer
        className="mt-auto border-t py-10"
        style={{
          borderColor: `color-mix(in srgb, ${branding.primary_color} 15%, transparent)`,
          background: `color-mix(in srgb, ${branding.secondary_color} 18%, var(--background))`,
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-center text-sm text-[color-mix(in_srgb,var(--brand-primary)_58%,#333)] md:flex-row md:text-left">
          <span style={{ fontFamily: "var(--font-playfair), serif" }} className="text-base text-[var(--brand-primary)]">
            {branding.company_name}
          </span>
          <span>Passeios com alma de boutique · FortalBooking</span>
        </div>
      </footer>
    </div>
  );
}
