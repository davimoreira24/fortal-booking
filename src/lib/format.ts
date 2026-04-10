export function formatBRLFromCents(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

/** Aceita formato brasileiro, ex.: 1.234,56 ou 199,90 */
export function parseBRLToCents(value: string): number {
  const t = value.trim();
  if (!t) return 0;
  const normalized = t.replace(/\./g, "").replace(",", ".");
  const n = Number.parseFloat(normalized);
  if (Number.isNaN(n)) return 0;
  return Math.round(n * 100);
}

export function whatsappUrl(e164: string | null | undefined, message?: string): string {
  if (!e164 || !e164.replace(/\D/g, "")) {
    return "#";
  }
  const digits = e164.replace(/\D/g, "");
  const base = `https://wa.me/${digits}`;
  if (message) {
    return `${base}?text=${encodeURIComponent(message)}`;
  }
  return base;
}
