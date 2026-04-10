"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { OperatorBranding } from "@/types/database";
import { Loader2 } from "lucide-react";

type Props = {
  initial: OperatorBranding;
};

export function BrandingForm({ initial }: Props) {
  const [rowId, setRowId] = useState(initial.id);
  const [companyName, setCompanyName] = useState(initial.company_name);
  const [tagline, setTagline] = useState(initial.tagline ?? "");
  const [logoUrl, setLogoUrl] = useState(initial.logo_url ?? "");
  const [primary, setPrimary] = useState(initial.primary_color);
  const [secondary, setSecondary] = useState(initial.secondary_color);
  const [accent, setAccent] = useState(initial.accent_color);
  const [whatsapp, setWhatsapp] = useState(initial.whatsapp_e164 ?? "");
  const [cnpj, setCnpj] = useState(initial.cnpj ?? "");
  const [docPhone, setDocPhone] = useState(initial.document_phone ?? "");
  const [docEmail, setDocEmail] = useState(initial.document_email ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("operator_branding")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (cancelled || !data) return;
      const b = data as OperatorBranding;
      setRowId(b.id);
      setCompanyName(b.company_name);
      setTagline(b.tagline ?? "");
      setLogoUrl(b.logo_url ?? "");
      setPrimary(b.primary_color);
      setSecondary(b.secondary_color);
      setAccent(b.accent_color);
      setWhatsapp(b.whatsapp_e164 ?? "");
      setCnpj(b.cnpj ?? "");
      setDocPhone(b.document_phone ?? "");
      setDocEmail(b.document_email ?? "");
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function uploadLogoIfNeeded(): Promise<string | null> {
    if (!file) return logoUrl || null;
    const supabase = createClient();
    const ext = file.name.split(".").pop() ?? "png";
    const path = `logo/${crypto.randomUUID()}.${ext}`;
    const { error: upError } = await supabase.storage.from("tour-photos").upload(path, file, {
      contentType: file.type || undefined,
    });
    if (upError) throw new Error(upError.message);
    const {
      data: { publicUrl },
    } = supabase.storage.from("tour-photos").getPublicUrl(path);
    return publicUrl;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const finalLogo = await uploadLogoIfNeeded();
      const supabase = createClient();
      const digits = whatsapp.replace(/\D/g, "") || null;
      const payload = {
        company_name: companyName.trim(),
        tagline: tagline.trim() || null,
        logo_url: finalLogo,
        primary_color: primary,
        secondary_color: secondary,
        accent_color: accent,
        whatsapp_e164: digits,
        cnpj: cnpj.trim() || null,
        document_phone: docPhone.trim() || null,
        document_email: docEmail.trim() || null,
        updated_at: new Date().toISOString(),
      };
      const { data: first } = await supabase
        .from("operator_branding")
        .select("id")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      const targetId = first?.id ?? rowId;
      if (targetId && first) {
        const { error: u } = await supabase.from("operator_branding").update(payload).eq("id", targetId);
        if (u) throw new Error(u.message);
        setRowId(targetId);
      } else {
        const { data: inserted, error: ins } = await supabase
          .from("operator_branding")
          .insert(payload)
          .select("id")
          .single();
        if (ins) throw new Error(ins.message);
        if (inserted?.id) setRowId(inserted.id as string);
      }
      if (finalLogo) setLogoUrl(finalLogo);
      setFile(null);
      setMessage("Marca atualizada. A vitrine e a lista de passageiros usam essas cores.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-5 rounded-2xl border border-[#1a2e4a12] bg-white p-6 shadow-sm"
    >
      <p className="text-sm text-[#5c4a3d]">
        Estas informações aparecem na landing pública e no timbrado da lista de passageiros.
      </p>
      <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
        Nome da operação
        <input
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          className="rounded-xl border border-[#1a2e4a18] px-3 py-2.5 outline-none ring-[#c45c3e] focus:ring-2"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
        Tagline (landing e texto abaixo do logo no PDF)
        <input
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
          className="rounded-xl border border-[#1a2e4a18] px-3 py-2.5 outline-none ring-[#c45c3e] focus:ring-2"
        />
      </label>
      <fieldset className="space-y-3 rounded-xl border border-[#1a2e4a14] bg-[#faf7f1] p-4">
        <legend className="px-1 text-sm font-semibold text-[#1a2e4a]">Timbrado da lista de passageiros (PDF)</legend>
        <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
          CNPJ
          <input
            value={cnpj}
            onChange={(e) => setCnpj(e.target.value)}
            placeholder="20.504.979/0001-42"
            className="rounded-xl border border-[#1a2e4a18] bg-white px-3 py-2.5 outline-none ring-[#c45c3e] focus:ring-2"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
          Telefone(s) no documento
          <input
            value={docPhone}
            onChange={(e) => setDocPhone(e.target.value)}
            placeholder="(85) 98750.7870 / 99706.8113"
            className="rounded-xl border border-[#1a2e4a18] bg-white px-3 py-2.5 outline-none ring-[#c45c3e] focus:ring-2"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
          E-mail no documento
          <input
            type="email"
            value={docEmail}
            onChange={(e) => setDocEmail(e.target.value)}
            placeholder="contato@empresa.com.br"
            className="rounded-xl border border-[#1a2e4a18] bg-white px-3 py-2.5 outline-none ring-[#c45c3e] focus:ring-2"
          />
        </label>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
          Azul marinho
          <input type="color" value={primary} onChange={(e) => setPrimary(e.target.value)} className="h-11 w-full cursor-pointer rounded-lg border border-[#1a2e4a18]" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
          Areia
          <input type="color" value={secondary} onChange={(e) => setSecondary(e.target.value)} className="h-11 w-full cursor-pointer rounded-lg border border-[#1a2e4a18]" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
          Terracota
          <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="h-11 w-full cursor-pointer rounded-lg border border-[#1a2e4a18]" />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
        WhatsApp (DDI + DDD + número)
        <input
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          placeholder="5584999998888"
          className="rounded-xl border border-[#1a2e4a18] px-3 py-2.5 outline-none ring-[#c45c3e] focus:ring-2"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
        Logo (imagem)
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[#1a2e4a] file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
        />
      </label>
      {logoUrl ? (
        <p className="text-xs text-[#5c4a3d]">
          Logo atual:{" "}
          <a href={logoUrl} className="font-medium text-[#b85c38] underline" target="_blank" rel="noreferrer">
            ver arquivo
          </a>
        </p>
      ) : null}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {message ? <p className="text-sm text-emerald-800">{message}</p> : null}
      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1a2e4a] px-8 py-3 text-sm font-semibold text-white disabled:opacity-60"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Salvar marca
      </button>
    </form>
  );
}
