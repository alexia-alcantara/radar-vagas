import { GoogleGenAI } from "@google/genai";

const MODELO_EMBEDDING = "gemini-embedding-001";
const DIMENSOES = 768;

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

type TipoTarefa = "SEMANTIC_SIMILARITY" | "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY";

export async function gerarEmbeddings(
  textos: string[],
  tipoTarefa: TipoTarefa = "SEMANTIC_SIMILARITY"
): Promise<number[][]> {
  const resposta = await ai.models.embedContent({
    model: MODELO_EMBEDDING,
    contents: textos,
    config: {
      taskType: tipoTarefa,
      outputDimensionality: DIMENSOES,
    },
  });

  return resposta.embeddings?.map((embedding) => embedding.values ?? []) ?? [];
}

export function calcularSimilaridade(vetorA: number[], vetorB: number[]): number {
  let produto = 0;
  let tamanhoA = 0;
  let tamanhoB = 0;

  for (let i = 0; i < vetorA.length; i++) {
    produto += vetorA[i] * vetorB[i];
    tamanhoA += vetorA[i] ** 2;
    tamanhoB += vetorB[i] ** 2;
  }

  return produto / (Math.sqrt(tamanhoA) * Math.sqrt(tamanhoB));
}