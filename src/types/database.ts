export type TourType = "serra" | "praia" | "cidade";

export type OperatorBranding = {
  id: string;
  company_name: string;
  logo_url: string | null;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  whatsapp_e164: string | null;
  tagline: string | null;
  /** Ex.: 20.504.979/0001-42 — aparece no cabeçalho da lista de passageiros */
  cnpj: string | null;
  /** Ex.: (85) 98750.7870 / 99706.8113 — linha “Telefone” do documento */
  document_phone: string | null;
  /** E-mail no timbrado (pode ser clicável no PDF como texto) */
  document_email: string | null;
  updated_at: string;
};

export type Service = {
  id: string;
  name: string;
  destination: string;
  price_cents: number;
  tour_type: TourType;
  description: string | null;
  tour_date: string;
  photo_url: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type PassengerRow = {
  id: string;
  fullName: string;
  document: string;
  phone: string;
};
