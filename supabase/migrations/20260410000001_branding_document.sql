-- Dados jurídicos / contato exibidos no timbrado da lista de passageiros
alter table public.operator_branding
  add column if not exists cnpj text,
  add column if not exists document_phone text,
  add column if not exists document_email text;
