"use client";

import { useCallback, useRef, useState } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { FileUp, Loader2, Plus, Trash2, Wand2, Download } from "lucide-react";
import type { OperatorBranding, PassengerRow } from "@/types/database";
import { extractPassengersFromFile, extractPassengersFromText } from "@/actions/extract-passengers";
import { ManifestTimbradoPrint } from "@/components/passengers/ManifestTimbradoPrint";
import { maskDateBR } from "@/lib/masks";

type Props = {
  branding: OperatorBranding;
};

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => {
      const res = r.result as string;
      const i = res.indexOf(",");
      resolve(i >= 0 ? res.slice(i + 1) : res);
    };
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

function newRow(): PassengerRow {
  return { id: crypto.randomUUID(), fullName: "", document: "", phone: "" };
}

async function downloadPdfFromElement(el: HTMLElement, fileName: string) {
  const canvas = await html2canvas(el, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: "#ffffff",
  });
  const imgData = canvas.toDataURL("image/png");
  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imgWidth = pageWidth;
  const imgHeight = (canvas.height * pageWidth) / canvas.width;
  let heightLeft = imgHeight;
  let position = 0;
  pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
  heightLeft -= pageHeight;
  while (heightLeft > 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
  }
  pdf.save(fileName);
}

export function PassengerManifestTool({ branding }: Props) {
  const printRef = useRef<HTMLDivElement>(null);
  const [pasted, setPasted] = useState("");
  const [rows, setRows] = useState<PassengerRow[]>([]);
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [dateDeparture, setDateDeparture] = useState("");
  const [dateReturn, setDateReturn] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const updateRow = useCallback((id: string, field: keyof PassengerRow, value: string) => {
    setRows((r) => r.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
  }, []);

  const removeRow = useCallback((id: string) => {
    setRows((r) => r.filter((row) => row.id !== id));
  }, []);

  const addRow = useCallback(() => {
    setRows((r) => [...r, newRow()]);
  }, []);

  async function onExtractText() {
    setErr(null);
    setBusy(true);
    try {
      const data = await extractPassengersFromText(pasted);
      setRows(data.length ? data : [newRow()]);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Falha na extração.");
    } finally {
      setBusy(false);
    }
  }

  async function onPickFile(file: File | null) {
    if (!file) return;
    setErr(null);
    setBusy(true);
    try {
      const b64 = await fileToBase64(file);
      const data = await extractPassengersFromFile(b64, file.type || "application/octet-stream");
      setRows(data.length ? data : [newRow()]);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Falha na leitura do arquivo.");
    } finally {
      setBusy(false);
    }
  }

  async function onDownloadPdf() {
    const el = printRef.current;
    if (!el) return;
    const slug = [origin, destination].filter(Boolean).join("-") || "lista-passageiros";
    const safeName = slug.replace(/[^\w\-]+/g, "-").slice(0, 48);
    await downloadPdfFromElement(el, `${safeName}.pdf`);
  }

  const tripMeta = {
    origin,
    destination,
    dateDeparture,
    dateReturn,
  };

  const dateFieldClass =
    "w-full rounded-xl border border-[#1a2e4a18] bg-[#faf7f1] px-3 py-3 font-mono text-base tabular-nums tracking-widest outline-none ring-[#c45c3e] transition placeholder:text-[#a89888] focus:border-[#c45c3e66] focus:bg-white focus:ring-2";

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#1a2e4a12] bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-[#1a2e4a]" style={{ fontFamily: "var(--font-playfair), serif" }}>
          1. Envie a lista bagunçada
        </h2>
        <p className="mt-1 text-sm text-[#5c4a3d]">
          PDF, print de WhatsApp, foto do caderno ou texto colado. A IA tenta achar nome, documento e telefone.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-stretch">
          <label className="flex flex-1 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#c45c3e55] bg-[#f6f1e8] px-4 py-8 text-center transition hover:border-[#c45c3e]">
            <FileUp className="mx-auto h-8 w-8 text-[#b85c38]" />
            <span className="mt-2 text-sm font-semibold text-[#1a2e4a]">Toque para escolher arquivo</span>
            <span className="text-xs text-[#5c4a3d]">PDF ou imagem</span>
            <input
              type="file"
              accept="application/pdf,image/*,.pdf"
              className="hidden"
              onChange={(e) => onPickFile(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>
        <label className="mt-4 flex flex-col gap-2">
          <span className="text-sm font-medium text-[#1a2e4a]">Ou cole o texto</span>
          <textarea
            value={pasted}
            onChange={(e) => setPasted(e.target.value)}
            rows={5}
            placeholder="Cole aqui nomes, CPFs e telefones como vierem…"
            className="min-h-[120px] w-full rounded-xl border border-[#1a2e4a18] px-3 py-3 text-base outline-none ring-[#c45c3e] focus:ring-2"
          />
        </label>
        <button
          type="button"
          onClick={onExtractText}
          disabled={busy || !pasted.trim()}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#c45c3e] py-3.5 text-sm font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-50 sm:w-auto sm:px-6"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
          Extrair com IA
        </button>
        {err ? <p className="mt-3 text-sm text-red-700">{err}</p> : null}
      </section>

      <section className="rounded-2xl border border-[#1a2e4a12] bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-[#1a2e4a]" style={{ fontFamily: "var(--font-playfair), serif" }}>
          2. Revise e ajuste
        </h2>
        <p className="mt-2 text-sm text-[#5c4a3d]">
          Estes campos alimentam o timbrado como na sua arte (origem/destino e datas).
        </p>
        <div className="mt-4 grid gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
              Origem
              <input
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="Ex.: Fortaleza"
                className="rounded-xl border border-[#1a2e4a18] bg-white px-3 py-2.5 outline-none ring-[#c45c3e] focus:ring-2"
                autoComplete="off"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
              Destino
              <input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Ex.: Jericoacoara"
                className="rounded-xl border border-[#1a2e4a18] bg-white px-3 py-2.5 outline-none ring-[#c45c3e] focus:ring-2"
                autoComplete="off"
              />
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
              <span className="flex items-center justify-between gap-2">
                Data – saída
                <span className="text-[10px] font-normal uppercase tracking-wide text-[#8b7355]">dd/mm/aaaa</span>
              </span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={dateDeparture}
                onChange={(e) => setDateDeparture(maskDateBR(e.target.value))}
                placeholder="dd/mm/aaaa"
                className={dateFieldClass}
                autoComplete="off"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium text-[#1a2e4a]">
              <span className="flex items-center justify-between gap-2">
                Data – retorno
                <span className="text-[10px] font-normal uppercase tracking-wide text-[#8b7355]">dd/mm/aaaa</span>
              </span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={dateReturn}
                onChange={(e) => setDateReturn(maskDateBR(e.target.value))}
                placeholder="dd/mm/aaaa"
                className={dateFieldClass}
                autoComplete="off"
              />
            </label>
          </div>
        </div>
        <div className="mt-6 space-y-3">
          {rows.length === 0 ? (
            <p className="rounded-xl bg-[#f6f1e8] px-4 py-6 text-center text-sm text-[#5c4a3d]">
              Nenhum passageiro ainda. Envie um arquivo ou cole texto e use &quot;Extrair com IA&quot;.
            </p>
          ) : (
            rows.map((row, idx) => (
              <div
                key={row.id}
                className="grid gap-3 rounded-xl border border-[#1a2e4a10] bg-[#faf7f1] p-3 sm:grid-cols-12 sm:items-end"
              >
                <p className="text-xs font-semibold text-[#b85c38] sm:col-span-12">Passageiro {idx + 1}</p>
                <label className="sm:col-span-5">
                  <span className="mb-1 block text-xs font-medium text-[#1a2e4a]">Nome</span>
                  <input
                    value={row.fullName}
                    onChange={(e) => updateRow(row.id, "fullName", e.target.value)}
                    className="w-full rounded-lg border border-[#1a2e4a18] bg-white px-3 py-3 text-base outline-none ring-[#c45c3e] focus:ring-2"
                  />
                </label>
                <label className="sm:col-span-4">
                  <span className="mb-1 block text-xs font-medium text-[#1a2e4a]">Documento</span>
                  <input
                    value={row.document}
                    onChange={(e) => updateRow(row.id, "document", e.target.value)}
                    className="w-full rounded-lg border border-[#1a2e4a18] bg-white px-3 py-3 text-base outline-none ring-[#c45c3e] focus:ring-2"
                  />
                </label>
                <label className="sm:col-span-2">
                  <span className="mb-1 block text-xs font-medium text-[#1a2e4a]">Telefone</span>
                  <input
                    value={row.phone}
                    onChange={(e) => updateRow(row.id, "phone", e.target.value)}
                    inputMode="tel"
                    className="w-full rounded-lg border border-[#1a2e4a18] bg-white px-3 py-3 text-base outline-none ring-[#c45c3e] focus:ring-2"
                  />
                </label>
                <div className="flex sm:col-span-1 sm:justify-end">
                  <button
                    type="button"
                    onClick={() => removeRow(row.id)}
                    className="rounded-lg p-3 text-red-700 transition hover:bg-red-50"
                    aria-label="Remover passageiro"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
        <button
          type="button"
          onClick={addRow}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#1a2e4a22] py-3 text-sm font-semibold text-[#1a2e4a] transition hover:border-[#c45c3e] sm:w-auto sm:px-6"
        >
          <Plus className="h-4 w-4" />
          Adicionar linha
        </button>
      </section>

      <section className="rounded-2xl border border-[#1a2e4a12] bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-[#1a2e4a]" style={{ fontFamily: "var(--font-playfair), serif" }}>
          3. Prévia timbrada & PDF
        </h2>
        <button
          type="button"
          onClick={onDownloadPdf}
          disabled={rows.length === 0}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1a2e4a] py-3.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-50 sm:w-auto sm:px-8"
        >
          <Download className="h-4 w-4" />
          Baixar PDF
        </button>
        <div className="mt-6 overflow-x-auto rounded-xl bg-[#e8e0d4] p-3">
          <ManifestTimbradoPrint
            ref={printRef}
            branding={branding}
            meta={tripMeta}
            passengers={rows}
          />
        </div>
      </section>
    </div>
  );
}
