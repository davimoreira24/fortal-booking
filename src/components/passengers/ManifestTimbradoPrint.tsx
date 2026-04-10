"use client";

/**
 * Layout do PDF da lista de passageiros — alinhado à referência em
 * `src/templates/list_template.html` (timbrado tipo WilsonTUR).
 * O HTML exportado por pdf2htmlEX não é renderizado aqui; esta é a versão
 * limpa para html2canvas + impressão consistente.
 */
import { forwardRef } from "react";
import type { OperatorBranding, PassengerRow } from "@/types/database";

export type ManifestTripMeta = {
  origin: string;
  destination: string;
  dateDeparture: string;
  dateReturn: string;
};

type Props = {
  branding: OperatorBranding;
  meta: ManifestTripMeta;
  passengers: PassengerRow[];
};

export const ManifestTimbradoPrint = forwardRef<HTMLDivElement, Props>(
  function ManifestTimbradoPrint({ branding, meta, passengers }, ref) {
    const cnpj = branding.cnpj?.trim();
    const docPhone = branding.document_phone?.trim();
    const docEmail = branding.document_email?.trim();
    const ring = branding.secondary_color || "#e8c4a8";
    const accent = branding.accent_color || "#c45c3e";

    const o = meta.origin.trim();
    const d = meta.destination.trim();
    const originDestLine = o && d ? `${o} / ${d}` : o || d || "";
    const dep = meta.dateDeparture.trim();
    const ret = meta.dateReturn.trim();

    return (
      <div
        ref={ref}
        className="mx-auto min-h-[1123px] w-[794px] max-w-none bg-white px-12 py-10 text-black shadow-lg"
        style={{
          fontFamily:
            '"Helvetica Neue", Helvetica, "Noto Sans", Arial, ui-sans-serif, system-ui, sans-serif',
        }}
      >
        <h1 className="text-center text-[22px] font-bold leading-tight tracking-tight text-black">
          LISTA DE PASSAGEIROS
        </h1>

        <div className="mt-3 space-y-0.5 text-center text-[11px] leading-relaxed text-black">
          {cnpj ? <p>CNPJ: {cnpj}</p> : null}
          {docPhone ? <p>Telefone: {docPhone}</p> : null}
          {docEmail ? (
            <p>
              <span className="text-[rgb(5,99,193)] underline">E-mail: {docEmail}</span>
            </p>
          ) : null}
          {!cnpj && !docPhone && !docEmail ? (
            <p className="text-gray-400">
              Preencha CNPJ, telefone e e-mail em Marca &amp; WhatsApp → bloco “Timbrado da lista”.
            </p>
          ) : null}
        </div>

        <div className="mt-8 space-y-3 text-left text-[12px] leading-snug">
          <p>
            <span className="font-bold uppercase tracking-tight">ORIGEM / DESTINO</span>
            {originDestLine ? (
              <>
                {" "}
                <span className="font-normal">— {originDestLine}</span>
              </>
            ) : (
              <span className="text-gray-300"> — _________________ / _________________</span>
            )}
          </p>
          <p>
            <span className="font-bold">DATA – saída | DATA – retorno</span>
            {dep || ret ? (
              <>
                {" "}
                <span className="font-normal">
                  — {dep || "—"} | {ret || "—"}
                </span>
              </>
            ) : (
              <span className="text-gray-300"> — _________________ | _________________</span>
            )}
          </p>
        </div>

        <div className="relative my-10 flex flex-col items-center justify-center">
          <div
            className="flex h-[240px] w-[240px] flex-col items-center justify-center rounded-full border-[3px] bg-white px-6 text-center"
            style={{ borderColor: ring }}
          >
            {branding.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={branding.logo_url}
                alt=""
                className="max-h-[120px] max-w-[200px] object-contain"
              />
            ) : (
              <span className="text-sm font-semibold text-gray-400">LOGO</span>
            )}
            {branding.tagline ? (
              <p
                className="mt-2 max-w-[200px] text-[9px] font-medium uppercase leading-tight tracking-[0.2em] text-gray-500"
                style={{ color: accent }}
              >
                {branding.tagline}
              </p>
            ) : null}
          </div>
        </div>

        <table className="w-full border-collapse text-[11px]">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 px-2 py-2 text-left font-bold">#</th>
              <th className="border border-gray-300 px-2 py-2 text-left font-bold">Nome completo</th>
              <th className="border border-gray-300 px-2 py-2 text-left font-bold">Documento</th>
              <th className="border border-gray-300 px-2 py-2 text-left font-bold">Telefone</th>
            </tr>
          </thead>
          <tbody>
            {passengers.map((row, i) => (
              <tr key={row.id} className={i % 2 === 0 ? "bg-white" : "bg-[#fafafa]"}>
                <td className="border border-gray-200 px-2 py-2 align-top">{i + 1}</td>
                <td className="border border-gray-200 px-2 py-2 align-top">{row.fullName}</td>
                <td className="border border-gray-200 px-2 py-2 align-top">{row.document}</td>
                <td className="border border-gray-200 px-2 py-2 align-top">{row.phone}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="mt-8 text-center text-[9px] text-gray-500">
          Documento gerado pelo FortalBooking — conferir dados antes do embarque.
        </p>
      </div>
    );
  },
);
