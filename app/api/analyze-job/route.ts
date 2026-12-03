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
  "desejaveisQueFaltam": string[],
  "compatibilidade": number (de 0 a 100),
  "dica": string (o que ela pode estudar ou destacar no currículo pra aumentar as chances nessa vaga)
}
Seja honesto: não diga que ela tem algo que não está no perfil.
Considere o que está no perfil e o que é consequência direta dele (ex.: anos de React e Angular implicam domínio de HTML, CSS e JavaScript moderno).
Use "requisitosParciais" quando ela tiver experiência relacionada, mas não exatamente o que a vaga pede (ex.: cria componentes reutilizáveis, mas nunca montou uma biblioteca de Design System).
Não invente experiência que não esteja no perfil nem seja consequência direta dele.
Tempo de experiência não é requisito parcial: ou ela atende ou não atende.
Em "requisitosQueFaltam" coloque só o que a vaga pede como obrigatório.
O que a vaga chama de desejável, diferencial ou "é um plus" e ela não tem vai em "desejaveisQueFaltam".
Se a vaga não separar obrigatórios de desejáveis, trate tudo como obrigatório.
Em "requisitosQueTenho" e "requisitosParciais" inclua também os desejáveis que ela atende.
Quando a vaga listar várias tecnologias juntas, avalie cada uma separadamente.
A compatibilidade deve pesar principalmente os requisitos obrigatórios.
`;

function montarTextoParaBusca(analise: AnaliseVaga) {
  const requisitos = [
    ...analise.requisitosQueTenho,
    ...analise.requisitosParciais,
    ...analise.requisitosQueFaltam,
    ...(analise.desejaveisQueFaltam ?? []),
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