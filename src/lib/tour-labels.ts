import type { TourType } from "@/types/database";

const LABELS: Record<TourType, string> = {
  serra: "Serra",
  praia: "Praia",
  cidade: "Cidade",
};

export function tourTypeLabel(type: TourType): string {
  return LABELS[type] ?? type;
}
