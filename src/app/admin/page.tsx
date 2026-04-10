import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function AdminHomePage() {
  return (
    <div className="space-y-10">
      <div>
        <h1
          className="text-3xl font-semibold text-[#1a2e4a]"
          style={{ fontFamily: "var(--font-playfair), serif" }}
        >
          Painel do operador
        </h1>
        <p className="mt-2 max-w-prose text-[#5c4a3d]">
          Cadastre passeios, ajuste sua marca na vitrine e gere a lista de passageiros na hora do embarque.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/services/new"
          className="group flex flex-col rounded-2xl border border-[#1a2e4a14] bg-white p-6 shadow-sm transition hover:border-[#c45c3e55] hover:shadow-md"
        >
          <span className="text-sm font-semibold uppercase tracking-wide text-[#b85c38]">
            Inventário
          </span>
          <span className="mt-2 text-lg font-medium text-[#1a2e4a]">Novo passeio</span>
          <p className="mt-1 text-sm text-[#5c4a3d]">Nome, destino, valor, tipo, data e foto.</p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#1a2e4a]">
            Cadastrar <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </span>
        </Link>
        <Link
          href="/admin/passengers"
          className="group flex flex-col rounded-2xl border border-[#1a2e4a14] bg-white p-6 shadow-sm transition hover:border-[#c45c3e55] hover:shadow-md"
        >
          <span className="text-sm font-semibold uppercase tracking-wide text-[#b85c38]">
            Embarque
          </span>
          <span className="mt-2 text-lg font-medium text-[#1a2e4a]">Lista de passageiros</span>
          <p className="mt-1 text-sm text-[#5c4a3d]">
            PDF, foto ou texto — a IA organiza; você revisa e baixa o PDF timbrado.
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#1a2e4a]">
            Abrir ferramenta <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </span>
        </Link>
      </div>
    </div>
  );
}
