"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";
import type { PassengerRow } from "@/types/database";

function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

const EXTRACTION_PROMPT = `Você é um assistente que extrai dados de listas de passageiros (PDF, foto ou texto colado).
Extraia cada pessoa com: nome completo, documento (CPF, RG ou passaporte como aparecer) e telefone com DDD.
Regras:
- Retorne APENAS JSON válido, sem markdown.
- Formato exato: { "passengers": [ { "fullName": "string", "document": "string", "phone": "string" } ] }
- Se um campo não existir, use string vazia "".
- Telefone: prefira só dígitos (ex: 85999998877). Ignore máscaras.
- Ignore cabeçalhos, totais e linhas que claramente não são passageiros.
- Se não houver passageiros, retorne { "passengers": [] }.`;

export async function extractPassengersFromText(
  text: string,
): Promise<PassengerRow[]> {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error("Cole um texto ou envie um arquivo.");
  }
  return runGemini([{ text: `${EXTRACTION_PROMPT}\n\n---\n${trimmed}` }]);
}

export async function extractPassengersFromFile(
  base64: string,
  mimeType: string,
): Promise<PassengerRow[]> {
  const normalizedMime = mimeType.toLowerCase().split(";")[0].trim();
  const allowed = new Set([
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/gif",
    "text/plain",
  ]);
  if (!allowed.has(normalizedMime)) {
    throw new Error(
      "Formato não suportado. Use PDF, imagem (PNG/JPEG/WebP) ou texto.",
    );
  }

  const genParts: Array<
    { text: string } | { inlineData: { mimeType: string; data: string } }
  > = [{ text: EXTRACTION_PROMPT }];

  if (normalizedMime === "text/plain") {
    const decoded = Buffer.from(base64, "base64").toString("utf8");
    genParts.push({ text: `---\n${decoded}` });
  } else {
    genParts.push({
      inlineData: { mimeType: normalizedMime, data: base64 },
    });
  }

  return runGemini(genParts);
}

async function runGemini(
  parts: Array<
    { text: string } | { inlineData: { mimeType: string; data: string } }
  >,
): Promise<PassengerRow[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Configure GEMINI_API_KEY no servidor (.env.local).");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-3.1-flash-lite-preview",
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.15,
    },
  });

  const result = await model.generateContent(parts);
  const text = result.response.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(
      "A IA retornou um formato inválido. Tente outro arquivo ou edite o texto.",
    );
  }

  const passengers = (parsed as { passengers?: unknown }).passengers;
  if (!Array.isArray(passengers)) {
    throw new Error("Resposta sem lista de passageiros.");
  }

  return passengers.map((p) => {
    const row = p as Record<string, unknown>;
    return {
      id: makeId(),
      fullName: String(row.fullName ?? ""),
      document: String(row.document ?? ""),
      phone: String(row.phone ?? ""),
    };
  });
}
