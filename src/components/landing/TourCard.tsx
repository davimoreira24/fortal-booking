import Image from "next/image";
import { MapPin, Sparkles } from "lucide-react";
import type { OperatorBranding, Service } from "@/types/database";
import { formatBRLFromCents, whatsappUrl } from "@/lib/format";
import { tourTypeLabel } from "@/lib/tour-labels";

type Props = {
  service: Service;
  branding: OperatorBranding;
};

export function TourCard({ service, branding }: Props) {
  const wa = whatsappUrl(branding.whatsapp_e164, `Olá! Quero consultar o passeio: ${service.name}`);
  const dateLabel = new Date(service.tour_date + "T12:00:00").toLocaleDateString("pt-BR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--brand-primary)_12%,transparent)] bg-white/70 shadow-[0_24px_60px_-28px_rgba(26,46,74,0.35)] backdrop-blur-sm transition duration-500 hover:-translate-y-1 hover:shadow-[0_32px_70px_-24px_rgba(180,70,40,0.35)]">
      <div
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r opacity-90"
        style={{
          background: `linear-gradient(90deg, ${branding.primary_color}, ${branding.accent_color}, ${branding.secondary_color})`,
        }}
      />
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--brand-secondary)]">
        {service.photo_url ? (
          <Image
            src={service.photo_url}
            alt={service.name}
            fill
            className="object-cover transition duration-700 group-hover:scale-[1.04]"
            sizes="(max-width:768px) 100vw, 33vw"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center text-[color-mix(in_srgb,var(--brand-primary)_45%,white)]"
            style={{ background: `linear-gradient(145deg, ${branding.secondary_color}, #fff)` }}
          >
            <Sparkles className="h-12 w-12" strokeWidth={1.25} />
          </div>
        )}
        <span
          className="absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold tracking-wide text-white shadow-md"
          style={{ backgroundColor: branding.primary_color }}
        >
          {tourTypeLabel(service.tour_type)}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5 pt-4">
        <div>
          <h3
            className="text-xl font-medium leading-snug tracking-tight text-[var(--brand-primary)]"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            {service.name}
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-[color-mix(in_srgb,var(--brand-primary)_58%,#6b4b35)]">
            <MapPin className="h-4 w-4 shrink-0" style={{ color: branding.accent_color }} />
            {service.destination} · {dateLabel}
          </p>
        </div>
        {service.description ? (
          <p className="line-clamp-3 text-sm leading-relaxed text-[color-mix(in_srgb,var(--brand-primary)_55%,#333)]">
            {service.description}
          </p>
        ) : null}
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-[color-mix(in_srgb,var(--brand-primary)_10%,transparent)] pt-4">
          <p
            className="text-lg font-semibold tabular-nums"
            style={{ color: branding.accent_color }}
          >
            {formatBRLFromCents(service.price_cents)}
          </p>
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:brightness-110 active:scale-[0.98] sm:px-5"
            style={{ backgroundColor: "#128C7E", boxShadow: `0 12px 28px -8px #128C7E` }}
          >
            Consultar no WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}
