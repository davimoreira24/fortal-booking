"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Service, TourType } from "@/types/database";
import { formatBRLFromCents, parseBRLToCents } from "@/lib/format";
import { Loader2 } from "lucide-react";

type Props = {
  initial?: Service | null;
};

function centsToDisplay(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function ServiceForm({ initial }: Props) {
  const router = useRouter();
  const editing = Boolean(initial);

  const [name, setName] = useState(initial?.name ?? "");
  const [destination, setDestination] = useState(initial?.destination ?? "");
  const [priceDisplay, setPriceDisplay] = useState(
    initial ? centsToDisplay(initial.price_cents) : "",
  );
  const [tourType, setTourType] = useState<TourType>(initial?.tour_type ?? "praia");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [tourDate, setTourDate] = useState(initial?.tour_date ?? "");
  const [active, setActive] = useState(initial?.active ?? true);
  const [photoUrl] = useState(initial?.photo_url ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function uploadIfNeeded(): Promise<string | null> {
    if (!file) return photoUrl || null;
    const supabase = createClient();
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error: upError } = await supabase.storage.from("tour-photos").upload(path, file, {
      upsert: false,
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
    const price_cents = parseBRLToCents(priceDisplay);
    if (!name.trim() || !destination.trim() || !tourDate || price_cents <= 0) {
      setError("Preencha nome, destino, data e um valor válido.");
      return;
    }
    setLoading(true);
    try {
      const finalPhoto = await uploadIfNeeded();
      const supabase = createClient();
      const payload = {
        name: name.trim(),
        destination: destination.trim(),
        price_cents,
        tour_type: tourType,
        description: description.trim() || null,
        tour_date: tourDate,
        photo_url: finalPhoto,
        active,
      };
      if (editing && initial) {
        const { error: u } = await supabase.from("services").update(payload).eq("id", initial.id);
        if (u) throw new Error(u.message);
      } else {
        const { error: i } = await supabase.from("services").insert(payload);
        if (i) throw new Error(i.message);
      }
      router.push("/admin/services");
      router.refresh();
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
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
          Nome do passeio
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-xl border border-[#1a2e4a18] px-3 py-2.5 text-base outline-none ring-[#c45c3e] focus:ring-2"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
          Destino
          <input
            required
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className="rounded-xl border border-[#1a2e4a18] px-3 py-2.5 text-base outline-none ring-[#c45c3e] focus:ring-2"
          />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
          Valor (R$)
          <input
            required
            inputMode="decimal"
            placeholder="0,00"
            value={priceDisplay}
            onChange={(e) => setPriceDisplay(e.target.value)}
            className="rounded-xl border border-[#1a2e4a18] px-3 py-2.5 text-base outline-none ring-[#c45c3e] focus:ring-2"
          />
          {priceDisplay ? (
            <span className="text-xs font-normal text-[#5c4a3d]">
              Prévia: {formatBRLFromCents(parseBRLToCents(priceDisplay))}
            </span>
          ) : null}
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
          Tipo
          <select
            value={tourType}
            onChange={(e) => setTourType(e.target.value as TourType)}
            className="rounded-xl border border-[#1a2e4a18] bg-white px-3 py-2.5 text-base outline-none ring-[#c45c3e] focus:ring-2"
          >
            <option value="serra">Serra</option>
            <option value="praia">Praia</option>
            <option value="cidade">Cidade</option>
          </select>
        </label>
      </div>
      <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
        Data do passeio
        <input
          type="date"
          required
          value={tourDate}
          onChange={(e) => setTourDate(e.target.value)}
          className="rounded-xl border border-[#1a2e4a18] px-3 py-2.5 text-base outline-none ring-[#c45c3e] focus:ring-2"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
        Descrição
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          className="rounded-xl border border-[#1a2e4a18] px-3 py-2.5 text-base outline-none ring-[#c45c3e] focus:ring-2"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
        Foto (PNG/JPEG/WebP)
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[#1a2e4a] file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
        />
        {photoUrl && !file ? (
          <span className="text-xs text-[#5c4a3d]">Foto atual mantida se você não escolher outra.</span>
        ) : null}
      </label>
      <label className="flex items-center gap-2 text-sm font-medium text-[#1a2e4a]">
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
        Ativo no catálogo público
      </label>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1a2e4a] py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60 sm:w-auto sm:px-10"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {editing ? "Salvar alterações" : "Cadastrar passeio"}
      </button>
    </form>
  );
}
