import type { CSSProperties } from "react";
import type { OperatorBranding } from "@/types/database";

export function brandingStyleVars(b: OperatorBranding): CSSProperties {
  return {
    "--brand-primary": b.primary_color,
    "--brand-secondary": b.secondary_color,
    "--brand-accent": b.accent_color,
  } as CSSProperties;
}
