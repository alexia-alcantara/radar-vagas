import { NextResponse } from "next/server";
import { gerarEmbeddings } from "@/lib/embeddings";
import { supabase } from "@/lib/supabase";

async function buscarPorTexto(busca: string) {
  const [embeddingBusca] = await gerarEmbeddings([busca], "RETRIEVAL_QUERY");
  return supabase.rpc("buscar_vagas_parecidas", { embedding_busca: embeddingBusca });
}

async function buscarParecidasCom(idVaga: number) {
  return supabase.rpc("vagas_parecidas_com", { id_vaga: idVaga });
}

export async function POST(request: Request) {
  const { busca, idVaga } = await request.json();

  if (!busca?.trim() && !idVaga) {
    return NextResponse.json({ erro: "Informe uma busca ou uma vaga" }, { status: 400 });
  }

  const { data, error } = idVaga ? await buscarParecidasCom(idVaga) : await buscarPorTexto(busca);

  if (error) {
    console.error("Erro ao buscar vagas parecidas:", error);
    return NextResponse.json({ erro: "Falha na busca" }, { status: 500 });
  }

  return NextResponse.json(data);
}