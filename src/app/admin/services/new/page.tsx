import { ServiceForm } from "@/components/admin/ServiceForm";

export default function NewServicePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-3xl font-semibold text-[#1a2e4a]"
          style={{ fontFamily: "var(--font-playfair), serif" }}
        >
          Novo passeio
        </h1>
        <p className="mt-1 text-sm text-[#5c4a3d]">
          Os dados são salvos na tabela <code className="rounded bg-[#1a2e4a0d] px-1">services</code> do Supabase.
        </p>
      </div>
      <ServiceForm />
    </div>
  );
}
