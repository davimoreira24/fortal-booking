import type { OperatorBranding } from "@/types/database";

export const DEFAULT_BRANDING: OperatorBranding = {
  id: "default",
  company_name: "FortalBooking",
  logo_url: null,
  primary_color: "#1a2e4a",
  secondary_color: "#d4c4a8",
  accent_color: "#c45c3e",
  whatsapp_e164: null,
  tagline: "Descubra o melhor do Ceará",
  cnpj: null,
  document_phone: null,
  document_email: null,
  updated_at: new Date().toISOString(),
};
