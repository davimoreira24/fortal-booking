-- FortalBooking — schema inicial
-- Execute no SQL Editor do Supabase ou via CLI.

-- Extensões
create extension if not exists "pgcrypto";

-- Marca do operador (white label)
create table if not exists public.operator_branding (
  id uuid primary key default gen_random_uuid(),
  company_name text not null default 'FortalBooking',
  logo_url text,
  primary_color text not null default '#1a2e4a',
  secondary_color text not null default '#d4c4a8',
  accent_color text not null default '#c45c3e',
  whatsapp_e164 text,
  tagline text,
  cnpj text,
  document_phone text,
  document_email text,
  updated_at timestamptz not null default now()
);

insert into public.operator_branding (company_name, tagline)
select 'FortalBooking', 'Descubra o melhor do Ceará'
where not exists (select 1 from public.operator_branding limit 1);

-- Serviços / passeios
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  destination text not null,
  price_cents integer not null check (price_cents >= 0),
  tour_type text not null check (tour_type in ('serra', 'praia', 'cidade')),
  description text,
  tour_date date not null,
  photo_url text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists services_active_tour_date_idx
  on public.services (active, tour_date desc);

-- RLS
alter table public.operator_branding enable row level security;
alter table public.services enable row level security;

create policy "operator_branding_select_public"
  on public.operator_branding for select
  using (true);

create policy "operator_branding_all_authenticated"
  on public.operator_branding for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "services_select_public_active"
  on public.services for select
  using (active = true);

create policy "services_all_authenticated"
  on public.services for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Bucket de fotos dos passeios
insert into storage.buckets (id, name, public)
values ('tour-photos', 'tour-photos', true)
on conflict (id) do nothing;

create policy "tour_photos_public_read"
  on storage.objects for select
  using (bucket_id = 'tour-photos');

create policy "tour_photos_auth_upload"
  on storage.objects for insert
  with check (bucket_id = 'tour-photos' and auth.role() = 'authenticated');

create policy "tour_photos_auth_update"
  on storage.objects for update
  using (bucket_id = 'tour-photos' and auth.role() = 'authenticated');

create policy "tour_photos_auth_delete"
  on storage.objects for delete
  using (bucket_id = 'tour-photos' and auth.role() = 'authenticated');
