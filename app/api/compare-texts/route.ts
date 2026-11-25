import { NextResponse } from "next/server";
import { calcularSimilaridade, gerarEmbeddings } from "@/lib/embeddings";

export async function POST(request: Request) {
  const { textos } = await request.json();

  if (!Array.isArray(textos) || textos.length < 2) {
    return NextResponse.json({ erro: "Envie pelo menos 2 textos" }, { status: 400 });
  }

  try {
    const vetores = await gerarEmbeddings(textos);

    const similaridades = vetores.map((vetorA) =>
      vetores.map((vetorB) => calcularSimilaridade(vetorA, vetorB))
    );

    return NextResponse.json({
      tamanhoVetor: vetores[0].length,
      previaVetores: vetores.map((vetor) => vetor.slice(0, 5)),
      similaridades,
    });
  } catch (erro) {
    console.error("Erro ao gerar embeddings dos textos:", erro);
    return NextResponse.json({ erro: "Falha ao gerar embeddings" }, { status: 500 });
  }
}