import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { after, NextResponse } from "next/server";
import { myProfile } from "@/lib/myProfile";
import { gerarEmbeddings } from "@/lib/embeddings";
import { supabase } from "@/lib/supabase";

const MODELOS = ["gemini-3.6-flash", "gemini-4-hydrogen"];

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const instrucoes = `
Você analisa vagas de emprego de tecnologia para uma candidata.
Compare a vaga com o perfil dela e devolva SOMENTE um JSON neste formato:
{
  "empresa": string ou null,
  "cargo": string,
  "nivel": "junior" | "pleno" | "senior" | "nao_informado",
  "modelo": "remoto" | "hibrido" | "presencial" | "nao_informado",
  "resumo": string (uma frase simples explicando o que a vaga é de verdade),
  "requisitosQueTenho": string[],
  "requisitosParciais": string[],
  "requisitosQueFaltam": string[],
  "compatibilidade": number (de 0 a 100),
  "dica": string (o que ela pode estudar ou destacar no currículo pra aumentar as chances nessa vaga)
}
Seja honesto: não diga que ela tem algo que não está no perfil.
Só coloque em "requisitosQueTenho" o que estiver escrito no perfil, sem deduzir.
Tempo de experiência não é requisito parcial: ou ela atende ou não atende.
`;

type AnaliseVaga = {
  empresa: string | null;
  cargo: string;
  resumo: string;
  requisitosQueTenho: string[];
  requisitosParciais: string[];
  requisitosQueFaltam: string[];
  compatibilidade: number;
};

function montarTextoParaBusca(analise: AnaliseVaga) {
  const requisitos = [
    ...analise.requisitosQueTenho,
    ...analise.requisitosParciais,
    ...analise.requisitosQueFaltam,
  ].join(", ");

  return `${analise.cargo}. ${analise.resumo} Requisitos: ${requisitos}`;
}

async function salvarVaga(analise: AnaliseVaga, textoVaga: string) {
  const [embedding] = await gerarEmbeddings([montarTextoParaBusca(analise)], "RETRIEVAL_DOCUMENT");

  const { error } = await supabase.from("vagas").insert({
    cargo: analise.cargo,
    empresa: analise.empresa,
    compatibilidade: analise.compatibilidade,
    analise,
    texto_original: textoVaga,
    embedding,
  });

  if (error) console.error("Erro ao salvar vaga:", error);
}

const TEMPO_LIMITE_MS = 30000;

async function gerarAnaliseComRetry(conteudo: string, tentativas = 3) {
  for (const modelo of MODELOS) {
    for (let tentativa = 1; tentativa <= tentativas; tentativa++) {
      try {
        console.log(`Analisando com ${modelo}, tentativa ${tentativa}`);

        return await ai.models.generateContent({
          model: modelo,
          contents: conteudo,
          config: {
            responseMimeType: "application/json",
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            abortSignal: AbortSignal.timeout(TEMPO_LIMITE_MS),
          },
        });
      } catch (erro) {
        const status = (erro as { status?: number }).status;
        const demorouDemais = (erro as Error).name === "TimeoutError";

        if (status === 429 || demorouDemais) {
          console.warn(`${modelo} ${demorouDemais ? "não respondeu a tempo" : "sem cota"}, indo para o próximo modelo`);
          break;
        }

        if (status !== 503) throw erro;

        console.warn(`${modelo} ocupado, tentativa ${tentativa} de ${tentativas}`);
        if (tentativa < tentativas) {
          await new Promise((resolver) => setTimeout(resolver, tentativa * 2000));
        }
      }
    }
  }

  throw new Error("Nenhum modelo disponível");
}

export async function POST(request: Request) {
  const { textoVaga } = await request.json();

  if (!textoVaga?.trim()) {
    return NextResponse.json({ erro: "Texto da vaga vazio" }, { status: 400 });
  }

  try {
    const resposta = await gerarAnaliseComRetry(
      `${instrucoes}\n\nPERFIL:\n${myProfile}\n\nVAGA:\n${textoVaga}`
    );

    const analise: AnaliseVaga = JSON.parse(resposta.text ?? "{}");
    after(() => salvarVaga(analise, textoVaga));

    return NextResponse.json(analise);
  } catch (erro) {
    console.error("Erro ao analisar vaga:", erro);
    return NextResponse.json({ erro: "Falha na análise" }, { status: 500 });
  }
}