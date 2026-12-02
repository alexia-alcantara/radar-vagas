import { NextResponse } from "next/server";
import { gerarEmbeddings } from "@/lib/embeddings";
import { transmitirTexto } from "@/lib/ia";
import { myProfile } from "@/lib/myProfile";
import { supabase } from "@/lib/supabase";


const instrucoes = `
Você é uma assistente de carreira que responde perguntas sobre as vagas salvas por uma desenvolvedora.
Use SOMENTE as vagas fornecidas e o perfil dela.
Se a resposta não estiver nas vagas, diga que não encontrou essa informação nas vagas salvas.
Ao citar uma vaga, use o cargo e a empresa.
Responda em português, de forma direta e organizada.
`;

type VagaContexto = {
  id: number;
  cargo: string;
  empresa: string | null;
  analise: Record<string, unknown>;
};

async function buscarVagasRelevantes(pergunta: string): Promise<VagaContexto[]> {
  const [embeddingPergunta] = await gerarEmbeddings([pergunta], "RETRIEVAL_QUERY");

  const { data, error } = await supabase.rpc("buscar_contexto_vagas", {
    embedding_busca: embeddingPergunta,
  });

  if (error) throw error;
  return data ?? [];
}

function montarContexto(vagas: VagaContexto[]) {
  return vagas
    .map((vaga, indice) => `VAGA ${indice + 1}: ${vaga.cargo} (${vaga.empresa ?? "empresa não informada"})\n${JSON.stringify(vaga.analise)}`)
    .join("\n\n");
}

function transformarEmStreamDeTexto(pedacosDeTexto: AsyncIterable<string>) {
  const codificador = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      try {
        for await (const pedaco of pedacosDeTexto) {
          controller.enqueue(codificador.encode(pedaco));
        }
      } catch (erro) {
        console.error("Erro ao transmitir resposta do chat:", erro);
      } finally {
        controller.close();
      }
    },
  });
}

export async function POST(request: Request) {
  const { pergunta } = await request.json();

  if (!pergunta?.trim()) {
    return NextResponse.json({ erro: "Pergunta vazia" }, { status: 400 });
  }

  try {
    const vagas = await buscarVagasRelevantes(pergunta);
    const conteudo = `${instrucoes}\n\nPERFIL:\n${myProfile}\n\nVAGAS:\n${montarContexto(vagas)}\n\nPERGUNTA:\n${pergunta}`;

    const pedacosDaResposta = await transmitirTexto(conteudo);

    const vagasUsadas = vagas.map(({ id, cargo, empresa }) => ({ id, cargo, empresa }));

    return new Response(transformarEmStreamDeTexto(pedacosDaResposta), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Vagas-Usadas": encodeURIComponent(JSON.stringify(vagasUsadas)),
      },
    });
  } catch (erro) {
    console.error("Erro ao responder pergunta do chat:", erro);
    return NextResponse.json({ erro: "Falha ao responder" }, { status: 500 });
  }
}