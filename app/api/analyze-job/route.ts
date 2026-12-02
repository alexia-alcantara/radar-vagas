import { after, NextResponse } from "next/server";
import { myProfile } from "@/lib/myProfile";
import { gerarEmbeddings } from "@/lib/embeddings";
import { gerarTexto } from "@/lib/ia";
import { supabase } from "@/lib/supabase";
import type { AnaliseVaga } from "@/lib/tipos";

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

export async function POST(request: Request) {
  const { textoVaga } = await request.json();

  if (!textoVaga?.trim()) {
    return NextResponse.json({ erro: "Texto da vaga vazio" }, { status: 400 });
  }

  try {
    const textoDaAnalise = await gerarTexto(
      `${instrucoes}\n\nPERFIL:\n${myProfile}\n\nVAGA:\n${textoVaga}`,
      true
    );

    const analise: AnaliseVaga = JSON.parse(textoDaAnalise || "{}");
    after(() => salvarVaga(analise, textoVaga));

    return NextResponse.json(analise);
  } catch (erro) {
    console.error("Erro ao analisar vaga:", erro);
    return NextResponse.json({ erro: "Falha na análise" }, { status: 500 });
  }
}